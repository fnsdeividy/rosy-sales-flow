const puppeteer = require('puppeteer');
const fs = require('fs');

// Configurações para produção
const PRODUCTION_CONFIG = {
  // URLs possíveis de produção
  possibleUrls: [
    'https://rosy-sales-flow.vercel.app',
    'https://cloro-pdv.vercel.app',
    'https://produtos-limpeza-pdv.vercel.app',
    'https://rosy-sales-flow-git-main.vercel.app'
  ],
  apiUrl: 'https://cloro-pdv-back.onrender.com',
  credentials: {
    email: 'cassiobrr@gmail.com',
    password: 'admin123'
  },
  timeout: 30000
};

async function findProductionUrl() {
  console.log('🔍 Procurando URL de produção...');

  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  for (const url of PRODUCTION_CONFIG.possibleUrls) {
    try {
      console.log(`🌐 Testando: ${url}`);
      await page.goto(url, { waitUntil: 'networkidle0', timeout: 10000 });

      const title = await page.title();
      console.log(`✅ Encontrado: ${url} - Título: ${title}`);
      await browser.close();
      return url;
    } catch (error) {
      console.log(`❌ ${url} não acessível: ${error.message}`);
    }
  }

  await browser.close();

  // Se não encontrar nenhuma URL, perguntar ao usuário
  console.log('\n❓ Não foi possível encontrar a URL de produção automaticamente.');
  console.log('💡 Por favor, forneça a URL de produção do frontend ou use uma das opções:');
  PRODUCTION_CONFIG.possibleUrls.forEach((url, index) => {
    console.log(`   ${index + 1}. ${url}`);
  });

  return null;
}

async function testProductionAPI() {
  console.log('\n🔌 === TESTANDO API DE PRODUÇÃO ===');

  try {
    const response = await fetch(`${PRODUCTION_CONFIG.apiUrl}/api/health`);
    if (response.ok) {
      console.log('✅ API de produção está online');
      return true;
    } else {
      console.log(`⚠️ API respondeu com status: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.log('❌ API de produção não está acessível:', error.message);
    return false;
  }
}

async function runProductionTest(productionUrl) {
  console.log('\n🚀 === INICIANDO TESTE EM PRODUÇÃO ===');
  console.log(`🌐 URL: ${productionUrl}`);
  console.log(`🔌 API: ${PRODUCTION_CONFIG.apiUrl}`);
  console.log(`📧 Usuário: ${PRODUCTION_CONFIG.credentials.email}`);

  const browser = await puppeteer.launch({
    headless: false, // Mostrar navegador para ver o que está acontecendo
    defaultViewport: { width: 1920, height: 1080 },
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-web-security',
      '--disable-features=VizDisplayCompositor'
    ]
  });

  const page = await browser.newPage();

  // Interceptar erros
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const error = `Console Error: ${msg.text()}`;
      console.log('🔴', error);
      errors.push(error);
    }
  });

  page.on('pageerror', error => {
    const errorMsg = `Page Error: ${error.message}`;
    console.log('🔴', errorMsg);
    errors.push(errorMsg);
  });

  page.on('response', response => {
    if (response.status() >= 400) {
      const error = `HTTP Error: ${response.status()} ${response.url()}`;
      console.log('🔴', error);
      errors.push(error);
    }
  });

  const results = {
    url: productionUrl,
    timestamp: new Date().toISOString(),
    tests: {
      pageLoad: false,
      login: false,
      dashboard: false,
      products: false,
      production: false,
      navigation: false
    },
    errors: [],
    screenshots: []
  };

  try {
    // 1. TESTE DE CARREGAMENTO DA PÁGINA
    console.log('\n📄 === TESTE DE CARREGAMENTO ===');
    await page.goto(productionUrl, { waitUntil: 'networkidle0', timeout: PRODUCTION_CONFIG.timeout });

    const title = await page.title();
    console.log(`📄 Título da página: ${title}`);

    await page.screenshot({ path: 'prod-page-load.png', fullPage: true });
    results.screenshots.push('prod-page-load.png');

    if (title && title.length > 0) {
      results.tests.pageLoad = true;
      console.log('✅ Página carregou com sucesso');
    }

    // 2. TESTE DE LOGIN
    console.log('\n🔐 === TESTE DE LOGIN ===');

    // Verificar se já está logado
    await page.waitForTimeout(2000);
    const isLoggedIn = await page.evaluate(() => {
      return !window.location.pathname.includes('/login') &&
        (document.querySelector('.dashboard') ||
          document.querySelector('[data-testid="dashboard"]') ||
          document.querySelector('nav') ||
          document.querySelector('.sidebar'));
    });

    if (isLoggedIn) {
      console.log('✅ Usuário já está logado');
      results.tests.login = true;
    } else {
      // Tentar fazer login
      try {
        // Procurar campos de login
        await page.waitForSelector('input[type="email"], input[name="email"], input[placeholder*="email"]', { timeout: 10000 });

        await page.type('input[type="email"], input[name="email"], input[placeholder*="email"]', PRODUCTION_CONFIG.credentials.email);
        await page.type('input[type="password"], input[name="password"], input[placeholder*="senha"]', PRODUCTION_CONFIG.credentials.password);

        await page.screenshot({ path: 'prod-login-filled.png', fullPage: true });
        results.screenshots.push('prod-login-filled.png');

        // Clicar no botão de login
        await page.click('button[type="submit"], button:contains("Entrar"), button:contains("Login"), .login-button');
        await page.waitForTimeout(5000);

        await page.screenshot({ path: 'prod-after-login.png', fullPage: true });
        results.screenshots.push('prod-after-login.png');

        // Verificar se login foi bem-sucedido
        const currentUrl = page.url();
        const hasLoginError = await page.$('.error, [role="alert"], .alert-destructive');

        if (!currentUrl.includes('/login') && !hasLoginError) {
          console.log('✅ Login realizado com sucesso');
          results.tests.login = true;
        } else {
          console.log('❌ Login falhou');
        }
      } catch (loginError) {
        console.log('❌ Erro no processo de login:', loginError.message);
      }
    }

    // 3. TESTE DE NAVEGAÇÃO
    console.log('\n🧭 === TESTE DE NAVEGAÇÃO ===');

    const navigationElements = await page.evaluate(() => {
      const navLinks = Array.from(document.querySelectorAll('nav a, .nav-link, .sidebar a, [href*="/"]'));
      return navLinks.map(link => ({
        text: link.textContent?.trim(),
        href: link.getAttribute('href')
      })).filter(link => link.text && link.href);
    });

    console.log(`🧭 Encontrados ${navigationElements.length} links de navegação`);
    if (navigationElements.length > 0) {
      results.tests.navigation = true;
      console.log('✅ Navegação disponível');
    }

    // 4. TESTE DO DASHBOARD
    console.log('\n📊 === TESTE DO DASHBOARD ===');

    try {
      // Tentar ir para o dashboard
      await page.goto(`${productionUrl}/`, { waitUntil: 'networkidle0', timeout: 15000 });
      await page.waitForTimeout(3000);

      await page.screenshot({ path: 'prod-dashboard.png', fullPage: true });
      results.screenshots.push('prod-dashboard.png');

      const dashboardElements = await page.evaluate(() => {
        return {
          cards: document.querySelectorAll('.card, [data-testid*="card"], .metric, .stat').length,
          charts: document.querySelectorAll('canvas, svg, .chart, .graph').length,
          tables: document.querySelectorAll('table, .table, .data-table').length
        };
      });

      console.log(`📊 Dashboard - Cards: ${dashboardElements.cards}, Charts: ${dashboardElements.charts}, Tables: ${dashboardElements.tables}`);

      if (dashboardElements.cards > 0 || dashboardElements.charts > 0 || dashboardElements.tables > 0) {
        results.tests.dashboard = true;
        console.log('✅ Dashboard carregado com sucesso');
      }
    } catch (dashError) {
      console.log('⚠️ Erro ao testar dashboard:', dashError.message);
    }

    // 5. TESTE DE PRODUTOS
    console.log('\n📦 === TESTE DE PRODUTOS ===');

    try {
      await page.goto(`${productionUrl}/produtos`, { waitUntil: 'networkidle0', timeout: 15000 });
      await page.waitForTimeout(3000);

      await page.screenshot({ path: 'prod-products.png', fullPage: true });
      results.screenshots.push('prod-products.png');

      const productsElements = await page.evaluate(() => {
        return {
          productList: document.querySelectorAll('.product, [data-testid*="product"], table tr, .card').length,
          addButton: !!document.querySelector('button:contains("Novo"), button:contains("Adicionar"), [data-testid*="add"]'),
          searchBox: !!document.querySelector('input[placeholder*="buscar"], input[placeholder*="search"], .search')
        };
      });

      console.log(`📦 Produtos - Lista: ${productsElements.productList}, Botão Add: ${productsElements.addButton}, Busca: ${productsElements.searchBox}`);

      if (productsElements.productList > 0 || productsElements.addButton || productsElements.searchBox) {
        results.tests.products = true;
        console.log('✅ Página de produtos funcionando');
      }
    } catch (prodError) {
      console.log('⚠️ Erro ao testar produtos:', prodError.message);
    }

    // 6. TESTE DE PRODUÇÃO
    console.log('\n🏭 === TESTE DE PRODUÇÃO ===');

    try {
      await page.goto(`${productionUrl}/producao`, { waitUntil: 'networkidle0', timeout: 15000 });
      await page.waitForTimeout(3000);

      await page.screenshot({ path: 'prod-production.png', fullPage: true });
      results.screenshots.push('prod-production.png');

      // Testar especificamente o botão Nova Receita que corrigimos
      const productionElements = await page.evaluate(() => {
        return {
          tabs: document.querySelectorAll('[role="tab"], .tab, .nav-tab').length,
          newRecipeButton: !!document.querySelector('[data-testid="add-bom"]'),
          materialsTab: !!document.querySelector('button:contains("Matérias"), button:contains("Materials")'),
          recipesTab: !!document.querySelector('button:contains("Receitas"), button:contains("Recipes")')
        };
      });

      console.log(`🏭 Produção - Tabs: ${productionElements.tabs}, Nova Receita: ${productionElements.newRecipeButton}`);

      // Testar especificamente o botão Nova Receita
      if (productionElements.recipesTab) {
        try {
          await page.click('button:contains("Receitas"), [data-value="recipes"]');
          await page.waitForTimeout(2000);

          const newRecipeButton = await page.$('[data-testid="add-bom"]');
          if (newRecipeButton) {
            console.log('✅ Botão "Nova Receita" encontrado - correção funcionando!');
            results.tests.production = true;
          }
        } catch (recipeError) {
          console.log('⚠️ Erro ao testar Nova Receita:', recipeError.message);
        }
      }

      if (productionElements.tabs > 0 || productionElements.newRecipeButton) {
        results.tests.production = true;
        console.log('✅ Página de produção funcionando');
      }
    } catch (prodError) {
      console.log('⚠️ Erro ao testar produção:', prodError.message);
    }

  } catch (error) {
    console.error('❌ Erro geral no teste:', error.message);
    errors.push(`General Error: ${error.message}`);
  } finally {
    results.errors = errors;

    // Salvar resultados
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const resultsFile = `production-test-results-${timestamp}.json`;
    fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2));

    // Relatório final
    console.log('\n📊 === RELATÓRIO FINAL DE PRODUÇÃO ===');
    console.log(`🌐 URL testada: ${productionUrl}`);
    console.log(`⏱️  Timestamp: ${results.timestamp}`);
    console.log('');

    Object.entries(results.tests).forEach(([test, passed]) => {
      const status = passed ? '✅ PASSOU' : '❌ FALHOU';
      console.log(`${status} ${test.toUpperCase()}`);
    });

    const totalTests = Object.keys(results.tests).length;
    const passedTests = Object.values(results.tests).filter(Boolean).length;
    const successRate = ((passedTests / totalTests) * 100).toFixed(1);

    console.log('');
    console.log(`📈 Taxa de sucesso: ${successRate}% (${passedTests}/${totalTests})`);

    if (errors.length > 0) {
      console.log(`🔴 Erros encontrados: ${errors.length}`);
      errors.slice(0, 5).forEach(error => console.log(`   - ${error}`));
      if (errors.length > 5) {
        console.log(`   ... e mais ${errors.length - 5} erros`);
      }
    } else {
      console.log('✅ Nenhum erro encontrado!');
    }

    console.log('');
    console.log(`📸 Screenshots salvos: ${results.screenshots.length}`);
    console.log(`📄 Resultados detalhados: ${resultsFile}`);

    await browser.close();

    return results;
  }
}

async function main() {
  console.log('🌍 === TESTE DE PRODUÇÃO - PLATAFORMA COMPLETA ===');

  // 1. Testar API de produção
  const apiOnline = await testProductionAPI();
  if (!apiOnline) {
    console.log('⚠️ API de produção não está online, mas continuando com o teste do frontend...');
  }

  // 2. Encontrar URL de produção
  let productionUrl = await findProductionUrl();

  if (!productionUrl) {
    // Se não encontrar automaticamente, usar a primeira URL como fallback
    productionUrl = PRODUCTION_CONFIG.possibleUrls[0];
    console.log(`🔄 Usando URL padrão: ${productionUrl}`);
  }

  // 3. Executar teste completo
  const results = await runProductionTest(productionUrl);

  // 4. Resultado final
  const successRate = (Object.values(results.tests).filter(Boolean).length / Object.keys(results.tests).length) * 100;

  if (successRate >= 80) {
    console.log('\n🎉 PRODUÇÃO ESTÁ FUNCIONANDO BEM!');
  } else if (successRate >= 60) {
    console.log('\n⚠️ PRODUÇÃO TEM ALGUNS PROBLEMAS');
  } else {
    console.log('\n🚨 PRODUÇÃO TEM PROBLEMAS SÉRIOS');
  }

  process.exit(successRate >= 60 ? 0 : 1);
}

if (require.main === module) {
  main().catch(error => {
    console.error('💥 Erro fatal:', error);
    process.exit(1);
  });
}

module.exports = { runProductionTest, findProductionUrl, testProductionAPI };
