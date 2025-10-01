// Teste simples de produção sem dependências externas
const https = require('https');
const http = require('http');

const PRODUCTION_URLS = [
  'https://rosy-sales-flow.vercel.app',
  'https://cloro-pdv.vercel.app',
  'https://produtos-limpeza-pdv.vercel.app'
];

const API_URL = 'https://cloro-pdv-back.onrender.com';

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;

    const req = protocol.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data,
          url: url
        });
      });
    });

    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Timeout'));
    });
  });
}

async function testAPI() {
  console.log('🔌 === TESTANDO API DE PRODUÇÃO ===');
  console.log(`🌐 URL: ${API_URL}`);

  try {
    const response = await makeRequest(`${API_URL}/api/health`);
    if (response.statusCode === 200) {
      console.log('✅ API está online e respondendo');
      return true;
    } else {
      console.log(`⚠️ API respondeu com status: ${response.statusCode}`);
      return false;
    }
  } catch (error) {
    console.log('❌ API não está acessível:', error.message);

    // Tentar endpoint alternativo
    try {
      const altResponse = await makeRequest(API_URL);
      if (altResponse.statusCode < 500) {
        console.log('✅ API está online (endpoint raiz)');
        return true;
      }
    } catch (altError) {
      console.log('❌ API completamente inacessível');
    }

    return false;
  }
}

async function testFrontend() {
  console.log('\n🌐 === TESTANDO FRONTEND DE PRODUÇÃO ===');

  const results = [];

  for (const url of PRODUCTION_URLS) {
    console.log(`\n🔍 Testando: ${url}`);

    try {
      const response = await makeRequest(url);

      const result = {
        url: url,
        statusCode: response.statusCode,
        accessible: response.statusCode < 400,
        hasTitle: response.data.includes('<title>'),
        hasReact: response.data.includes('react') || response.data.includes('React'),
        hasVite: response.data.includes('vite') || response.data.includes('Vite'),
        size: response.data.length
      };

      if (result.accessible) {
        console.log(`✅ Acessível - Status: ${result.statusCode}`);
        console.log(`📄 Tamanho: ${result.size} bytes`);
        console.log(`⚛️  React detectado: ${result.hasReact ? 'Sim' : 'Não'}`);
        console.log(`⚡ Vite detectado: ${result.hasVite ? 'Sim' : 'Não'}`);

        // Extrair título se possível
        const titleMatch = response.data.match(/<title>(.*?)<\/title>/i);
        if (titleMatch) {
          console.log(`📋 Título: ${titleMatch[1]}`);
        }
      } else {
        console.log(`❌ Não acessível - Status: ${result.statusCode}`);
      }

      results.push(result);

    } catch (error) {
      console.log(`❌ Erro: ${error.message}`);
      results.push({
        url: url,
        accessible: false,
        error: error.message
      });
    }
  }

  return results;
}

async function testSpecificEndpoints(baseUrl) {
  console.log(`\n🧪 === TESTANDO ENDPOINTS ESPECÍFICOS ===`);
  console.log(`🌐 Base URL: ${baseUrl}`);

  const endpoints = [
    '/',
    '/login',
    '/produtos',
    '/producao',
    '/vendas',
    '/estoque'
  ];

  const results = [];

  for (const endpoint of endpoints) {
    const fullUrl = `${baseUrl}${endpoint}`;
    console.log(`🔍 Testando: ${endpoint}`);

    try {
      const response = await makeRequest(fullUrl);
      const accessible = response.statusCode < 400;

      console.log(`${accessible ? '✅' : '❌'} ${endpoint} - Status: ${response.statusCode}`);

      results.push({
        endpoint: endpoint,
        statusCode: response.statusCode,
        accessible: accessible
      });

    } catch (error) {
      console.log(`❌ ${endpoint} - Erro: ${error.message}`);
      results.push({
        endpoint: endpoint,
        accessible: false,
        error: error.message
      });
    }
  }

  return results;
}

async function main() {
  console.log('🌍 === TESTE SIMPLES DE PRODUÇÃO ===');
  console.log(`⏰ Timestamp: ${new Date().toISOString()}`);

  const testResults = {
    timestamp: new Date().toISOString(),
    api: null,
    frontend: [],
    endpoints: [],
    summary: {}
  };

  // 1. Testar API
  testResults.api = await testAPI();

  // 2. Testar Frontend
  testResults.frontend = await testFrontend();

  // 3. Encontrar URL funcional e testar endpoints
  const workingUrl = testResults.frontend.find(result => result.accessible);
  if (workingUrl) {
    console.log(`\n🎯 URL funcional encontrada: ${workingUrl.url}`);
    testResults.endpoints = await testSpecificEndpoints(workingUrl.url);
  } else {
    console.log('\n❌ Nenhuma URL de frontend funcional encontrada');
  }

  // 4. Resumo final
  console.log('\n📊 === RESUMO FINAL ===');

  const apiStatus = testResults.api ? '✅ ONLINE' : '❌ OFFLINE';
  console.log(`🔌 API: ${apiStatus}`);

  const accessibleFrontends = testResults.frontend.filter(f => f.accessible).length;
  const totalFrontends = testResults.frontend.length;
  console.log(`🌐 Frontend: ${accessibleFrontends}/${totalFrontends} URLs acessíveis`);

  if (testResults.endpoints.length > 0) {
    const accessibleEndpoints = testResults.endpoints.filter(e => e.accessible).length;
    const totalEndpoints = testResults.endpoints.length;
    console.log(`🧪 Endpoints: ${accessibleEndpoints}/${totalEndpoints} funcionando`);
  }

  // Salvar resultados
  const fs = require('fs');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `production-test-simple-${timestamp}.json`;

  testResults.summary = {
    apiOnline: testResults.api,
    accessibleFrontends: accessibleFrontends,
    totalFrontends: totalFrontends,
    workingUrl: workingUrl?.url || null,
    accessibleEndpoints: testResults.endpoints.filter(e => e.accessible).length,
    totalEndpoints: testResults.endpoints.length
  };

  fs.writeFileSync(filename, JSON.stringify(testResults, null, 2));
  console.log(`\n📄 Resultados salvos em: ${filename}`);

  // Status final
  const overallHealth = testResults.api && accessibleFrontends > 0;
  if (overallHealth) {
    console.log('\n🎉 PRODUÇÃO ESTÁ FUNCIONANDO!');
    if (workingUrl) {
      console.log(`🌐 Acesse: ${workingUrl.url}`);
      console.log(`📧 Login: cassiobrr@gmail.com`);
      console.log(`🔑 Senha: admin123`);
    }
  } else {
    console.log('\n🚨 PROBLEMAS DETECTADOS EM PRODUÇÃO');
  }

  process.exit(overallHealth ? 0 : 1);
}

if (require.main === module) {
  main().catch(error => {
    console.error('💥 Erro fatal:', error);
    process.exit(1);
  });
}
