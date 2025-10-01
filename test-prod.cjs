// Teste rápido de produção
const https = require('https');

const URLS = [
  'https://rosy-sales-flow.vercel.app',
  'https://cloro-pdv.vercel.app',
  'https://produtos-limpeza-pdv.vercel.app'
];

const API_URL = 'https://cloro-pdv-back.onrender.com';

function testUrl(url) {
  return new Promise((resolve) => {
    console.log(`🔍 Testando: ${url}`);

    const req = https.get(url, (res) => {
      console.log(`✅ ${url} - Status: ${res.statusCode}`);
      resolve({ url, status: res.statusCode, success: res.statusCode < 400 });
    });

    req.on('error', (error) => {
      console.log(`❌ ${url} - Erro: ${error.message}`);
      resolve({ url, success: false, error: error.message });
    });

    req.setTimeout(10000, () => {
      req.destroy();
      console.log(`⏰ ${url} - Timeout`);
      resolve({ url, success: false, error: 'Timeout' });
    });
  });
}

async function main() {
  console.log('🌍 === TESTE RÁPIDO DE PRODUÇÃO ===');
  console.log(`⏰ ${new Date().toISOString()}`);

  // Testar API
  console.log('\n🔌 Testando API...');
  const apiResult = await testUrl(API_URL);

  // Testar URLs do frontend
  console.log('\n🌐 Testando Frontend...');
  const results = [];

  for (const url of URLS) {
    const result = await testUrl(url);
    results.push(result);
  }

  // Resumo
  console.log('\n📊 === RESUMO ===');
  console.log(`🔌 API: ${apiResult.success ? '✅ ONLINE' : '❌ OFFLINE'}`);

  const workingUrls = results.filter(r => r.success);
  console.log(`🌐 Frontend: ${workingUrls.length}/${results.length} URLs funcionando`);

  if (workingUrls.length > 0) {
    console.log('\n🎉 PRODUÇÃO FUNCIONANDO!');
    console.log(`🌐 Acesse: ${workingUrls[0].url}`);
    console.log(`📧 Login: cassiobrr@gmail.com`);
    console.log(`🔑 Senha: admin123`);
  } else {
    console.log('\n🚨 PROBLEMAS EM PRODUÇÃO');
  }
}

main().catch(console.error);
