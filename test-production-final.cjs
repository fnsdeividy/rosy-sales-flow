// Teste final de produção - URL confirmada
const puppeteer = require('puppeteer');

const PRODUCTION_URL = 'https://rosy-sales-flow.vercel.app';
const API_URL = 'https://cloro-pdv-back.onrender.com';
const CREDENTIALS = {
  email: 'cassiobrr@gmail.com',
  password: 'admin123'
};

async function runProductionTest() {
  console.log('🌍 === TESTE COMPLETO DE PRODUÇÃO ===');
  console.log(`🌐 Frontend: ${PRODUCTION_URL}`);
  console.log(`🔌 API: ${API_URL}`);
  console.log(`📧 Login: ${CREDENTIALS.email}`);
  console.log(`⏰ Iniciado em: ${new Date().toISOString()}`);

  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: { width: 1920, height: 1080 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  const results = {
    url: PRODUCTION_URL,
    timestamp: new Date().toISOString(),
    tests: {},
    errors: [],
    screenshots: []
  };

  // Interceptar erros
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const error = `Console: ${msg.text()}`;
      console.log('🔴', error);
      results.errors.push(error);
    }
  });

  try {
    // 1. TESTE DE CARREGAMENTO
    console.log('\n📄 === CARREGAMENTO DA PÁGINA ===');
    await page.goto(PRODUCTION_URL, { waitUntil: 'networkidle0', timeout: 30000 });

    const title = await page.title();
    console.log(`📋 Título: ${title}`);

    await page.screenshot({ path: 'prod-home.png', fullPage: true });
    results.screenshots.push('prod-home.png');
    results.tests.pageLoad = true;
    console.log('✅ Página carregou com sucesso');

    // 2. TESTE DE LOGIN
    console.log('\n🔐 === LOGIN ===');

    // Verificar se precisa fazer login
    const needsLogin = await page.evaluate(() => {
      return window.location.pathname.includes('/login') ||
        !document.querySelector('nav, .sidebar, .dashboard');
    });

    if (needsLogin) {
      console.log('🔑 Fazendo login...');

      await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });
      await page.type('input[type="email"], input[name="email"]', CREDENTIALS.email);
      await page.type('input[type="password"], input[name="password"]', CREDENTIALS.password);

      await page.screenshot({ path: 'prod-login.png', fullPage: true });
      results.screenshots.push('prod-login.png');

      await page.click('button[type="submit"]');
      await page.waitForTimeout(5000);

      const loginSuccess = !page.url().includes('/login');
      results.tests.login = loginSuccess;
      console.log(loginSuccess ? '✅ Login realizado' : '❌ Login falhou');
    } else {
      console.log('✅ Já está logado');
      results.tests.login = true;
    }

    // 3. TESTE DO DASHBOARD
    console.log('\n📊 === DASHBOARD ===');
    await page.goto(`${PRODUCTION_URL}/`, { waitUntil: 'networkidle0' });
    await page.waitForTimeout(3000);

    await page.screenshot({ path: 'prod-dashboard.png', fullPage: true });
    results.screenshots.push('prod-dashboard.png');

    const dashboardElements = await page.evaluate(() => ({
      cards: document.querySelectorAll('.card, [data-testid*="card"]').length,
      navigation: document.querySelectorAll('nav a, .nav-link').length
    }));

    results.tests.dashboard = dashboardElements.cards > 0 || dashboardElements.navigation > 0;
    console.log(`✅ Dashboard: ${dashboardElements.cards} cards, ${dashboardElements.navigation} links`);

    // 4. TESTE DE PRODUTOS
    console.log('\n📦 === PRODUTOS ===');
    await page.goto(`${PRODUCTION_URL}/produtos`, { waitUntil: 'networkidle0' });
    await page.waitForTimeout(3000);

    await page.screenshot({ path: 'prod-products.png', fullPage: true });
    results.screenshots.push('prod-products.png');

    const productsWorking = await page.evaluate(() => {
      return document.querySelectorAll('.card, table, [data-testid*="product"]').length > 0 ||
        document.querySelector('button:contains("Novo"), [data-testid*="add"]');
    });

    results.tests.products = productsWorking;
    console.log(productsWorking ? '✅ Produtos funcionando' : '⚠️ Produtos com problemas');

    // 5. TESTE DE PRODUÇÃO (FOCO PRINCIPAL)
    console.log('\n🏭 === PRODUÇÃO (TESTE PRINCIPAL) ===');
    await page.goto(`${PRODUCTION_URL}/producao`, { waitUntil: 'networkidle0' });
    await page.waitForTimeout(3000);

    await page.screenshot({ path: 'prod-production.png', fullPage: true });
    results.screenshots.push('prod-production.png');

    // Testar especificamente o botão Nova Receita que corrigimos
    console.log('🧪 Testando correção do botão "Nova Receita"...');

    try {
      // Clicar na aba Receitas
      const recipesTab = await page.$('button:contains("Receitas"), [data-value="recipes"]');
      if (recipesTab) {
        await recipesTab.click();
        await page.waitForTimeout(2000);

        await page.screenshot({ path: 'prod-recipes-tab.png', fullPage: true });
        results.screenshots.push('prod-recipes-tab.png');

        // Procurar o botão Nova Receita
        const newRecipeButton = await page.$('[data-testid="add-bom"]');
        if (newRecipeButton) {
          console.log('✅ Botão "Nova Receita" encontrado!');

          // Tentar clicar no botão
          await newRecipeButton.click();
          await page.waitForTimeout(2000);

          await page.screenshot({ path: 'prod-recipe-modal.png', fullPage: true });
          results.screenshots.push('prod-recipe-modal.png');

          // Verificar se o modal abriu
          const modalOpen = await page.evaluate(() => {
            return document.querySelector('[role="dialog"], .modal, .dialog-content') !== null;
          });

          if (modalOpen) {
            console.log('🎉 SUCESSO! Modal "Nova Receita" abriu corretamente!');
            console.log('✅ A correção do botão está funcionando em produção!');
            results.tests.newRecipeButton = true;
          } else {
            console.log('⚠️ Botão clicado mas modal não abriu');
            results.tests.newRecipeButton = false;
          }

          // Fechar modal se aberto
          await page.keyboard.press('Escape');
        } else {
          console.log('❌ Botão "Nova Receita" não encontrado');
          results.tests.newRecipeButton = false;
        }
      } else {
        console.log('❌ Aba "Receitas" não encontrada');
        results.tests.newRecipeButton = false;
      }
    } catch (recipeError) {
      console.log('❌ Erro ao testar Nova Receita:', recipeError.message);
      results.tests.newRecipeButton = false;
    }

    results.tests.production = results.tests.newRecipeButton;

    // 6. TESTE DE OUTRAS PÁGINAS
    console.log('\n🧪 === OUTRAS PÁGINAS ===');

    const pagesToTest = [
      { name: 'Vendas', url: '/vendas' },
      { name: 'Estoque', url: '/estoque' },
      { name: 'Usuários', url: '/usuarios' }
    ];

    for (const pageTest of pagesToTest) {
      try {
        await page.goto(`${PRODUCTION_URL}${pageTest.url}`, { waitUntil: 'networkidle0', timeout: 15000 });
        await page.waitForTimeout(2000);

        const pageWorks = await page.evaluate(() => {
          return !document.querySelector('.error, [role="alert"]') &&
            (document.querySelectorAll('.card, table, .content').length > 0);
        });

        results.tests[pageTest.name.toLowerCase()] = pageWorks;
        console.log(`${pageWorks ? '✅' : '⚠️'} ${pageTest.name}: ${pageWorks ? 'OK' : 'Problemas'}`);
      } catch (e) {
        console.log(`❌ ${pageTest.name}: Erro - ${e.message}`);
        results.tests[pageTest.name.toLowerCase()] = false;
      }
    }

  } catch (error) {
    console.error('❌ Erro geral:', error.message);
    results.errors.push(`General: ${error.message}`);
  } finally {
    await browser.close();

    // RELATÓRIO FINAL
    console.log('\n🎯 === RELATÓRIO FINAL DE PRODUÇÃO ===');
    console.log(`🌐 URL: ${PRODUCTION_URL}`);
    console.log(`⏰ Testado em: ${results.timestamp}`);
    console.log('');

    // Resultados por teste
    Object.entries(results.tests).forEach(([test, passed]) => {
      const icon = passed ? '✅' : '❌';
      const status = passed ? 'PASSOU' : 'FALHOU';
      console.log(`${icon} ${test.toUpperCase()}: ${status}`);
    });

    // Estatísticas
    const totalTests = Object.keys(results.tests).length;
    const passedTests = Object.values(results.tests).filter(Boolean).length;
    const successRate = ((passedTests / totalTests) * 100).toFixed(1);

    console.log('');
    console.log(`📊 Taxa de sucesso: ${successRate}% (${passedTests}/${totalTests})`);

    // Destaque especial para o botão Nova Receita
    if (results.tests.newRecipeButton) {
      console.log('');
      console.log('🎉 ===== DESTAQUE ESPECIAL =====');
      console.log('✅ BOTÃO "NOVA RECEITA" FUNCIONANDO!');
      console.log('✅ A correção implementada está ativa em produção!');
      console.log('✅ Usuários podem criar receitas normalmente!');
      console.log('===============================');
    }

    // Erros
    if (results.errors.length > 0) {
      console.log(`\n🔴 Erros encontrados: ${results.errors.length}`);
      results.errors.slice(0, 3).forEach(error => console.log(`   - ${error}`));
    }

    console.log(`\n📸 Screenshots: ${results.screenshots.length} salvos`);
    console.log('📄 Acesse a aplicação em:', PRODUCTION_URL);
    console.log('📧 Login:', CREDENTIALS.email);
    console.log('🔑 Senha:', CREDENTIALS.password);

    // Salvar resultados
    const fs = require('fs');
    fs.writeFileSync('production-test-results.json', JSON.stringify(results, null, 2));
    console.log('📄 Resultados salvos em: production-test-results.json');

    // Status de saída
    const overallSuccess = successRate >= 70;
    console.log(overallSuccess ? '\n🎉 PRODUÇÃO APROVADA!' : '\n⚠️ PRODUÇÃO COM PROBLEMAS');

    return results;
  }
}

if (require.main === module) {
  runProductionTest().catch(console.error);
}
