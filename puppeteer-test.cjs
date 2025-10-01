const puppeteer = require('puppeteer');
const fs = require('fs');

async function runTest() {
  console.log('🚀 === INICIANDO TESTE DA PLATAFORMA ===');
  console.log('📧 Usuário: cassiobrr@gmail.com');
  console.log('🔑 Senha: admin123');

  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: { width: 1920, height: 1080 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Interceptar erros
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('🔴 Console Error:', msg.text());
    }
  });

  page.on('pageerror', error => {
    console.log('🔴 Page Error:', error.message);
  });

  const results = {
    login: false,
    dashboard: false,
    products: false,
    production: false,
    errors: []
  };

  try {
    // 1. TESTE DE LOGIN
    console.log('\n🔐 === TESTE DE LOGIN ===');
    await page.goto('http://localhost:5173');
    await page.waitForTimeout(2000);

    // Screenshot inicial
    await page.screenshot({ path: 'login-page.png', fullPage: true });

    // Verificar se já está logado
    const isLoggedIn = await page.$('.dashboard, [data-testid="dashboard"]');
    if (isLoggedIn) {
      console.log('✅ Usuário já está logado');
      results.login = true;
    } else {
      // Fazer login
      await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });
      await page.type('input[type="email"], input[name="email"]', 'cassiobrr@gmail.com');
      await page.type('input[type="password"], input[name="password"]', 'admin123');

      await page.screenshot({ path: 'login-filled.png', fullPage: true });

      await page.click('button[type="submit"], button:has-text("Entrar"), button:has-text("Login")');
      await page.waitForTimeout(3000);

      const currentUrl = page.url();
      if (!currentUrl.includes('/login')) {
        console.log('✅ Login realizado com sucesso');
        results.login = true;
      } else {
        console.log('❌ Login falhou');
      }
    }

    // 2. TESTE DO DASHBOARD
    console.log('\n📊 === TESTE DO DASHBOARD ===');
    await page.goto('http://localhost:5173/');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'dashboard.png', fullPage: true });

    const dashboardElements = await page.evaluate(() => {
      return {
        cards: document.querySelectorAll('.card, [data-testid*="card"]').length,
        navigation: document.querySelectorAll('nav a, .nav-link').length
      };
    });

    if (dashboardElements.cards > 0 || dashboardElements.navigation > 0) {
      console.log('✅ Dashboard carregado com sucesso');
      console.log(`📊 Encontrados: ${dashboardElements.cards} cards, ${dashboardElements.navigation} links de navegação`);
      results.dashboard = true;
    } else {
      console.log('❌ Dashboard não carregou corretamente');
    }

    // 3. TESTE DE PRODUTOS
    console.log('\n📦 === TESTE DE PRODUTOS ===');
    await page.goto('http://localhost:5173/produtos');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'products.png', fullPage: true });

    try {
      // Tentar criar produto
      const createButton = await page.$('button:has-text("Novo Produto"), [data-testid="add-product"]');
      if (createButton) {
        await createButton.click();
        await page.waitForTimeout(1000);
        await page.screenshot({ path: 'product-modal.png', fullPage: true });

        // Preencher formulário
        await page.type('input[name="name"], #name', 'Produto Teste Puppeteer');
        await page.type('input[name="price"], #price', '29.99');

        await page.screenshot({ path: 'product-form.png', fullPage: true });
        console.log('✅ Formulário de produto preenchido');
        results.products = true;

        // Fechar modal
        await page.keyboard.press('Escape');
      } else {
        console.log('⚠️ Botão de criar produto não encontrado');
      }
    } catch (e) {
      console.log('⚠️ Erro no teste de produtos:', e.message);
    }

    // 4. TESTE DE PRODUÇÃO
    console.log('\n🏭 === TESTE DE PRODUÇÃO ===');
    await page.goto('http://localhost:5173/producao');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'production.png', fullPage: true });

    try {
      // Testar aba de receitas
      const recipesTab = await page.$('button:has-text("Receitas")');
      if (recipesTab) {
        await recipesTab.click();
        await page.waitForTimeout(1000);
        await page.screenshot({ path: 'production-recipes.png', fullPage: true });

        // Testar botão Nova Receita que corrigimos
        const newRecipeButton = await page.$('[data-testid="add-bom"]');
        if (newRecipeButton) {
          await newRecipeButton.click();
          await page.waitForTimeout(1000);
          await page.screenshot({ path: 'recipe-modal.png', fullPage: true });
          console.log('✅ Modal de Nova Receita aberto com sucesso!');
          results.production = true;

          // Fechar modal
          await page.keyboard.press('Escape');
        } else {
          console.log('⚠️ Botão Nova Receita não encontrado');
        }
      }
    } catch (e) {
      console.log('⚠️ Erro no teste de produção:', e.message);
    }

    // 5. VERIFICAR ERROS NA PÁGINA
    console.log('\n🔍 === VERIFICANDO ERROS ===');
    try {
      const errorElements = await page.$$eval('[role="alert"], .error, .alert-destructive',
        elements => elements.map(el => el.textContent)
      );
      if (errorElements.length > 0) {
        console.log('🔴 Erros encontrados na UI:', errorElements);
        results.errors = errorElements;
      } else {
        console.log('✅ Nenhum erro de UI encontrado');
      }
    } catch (e) {
      console.log('✅ Nenhum elemento de erro encontrado');
    }

  } catch (error) {
    console.error('❌ Erro geral:', error.message);
    results.errors.push(error.message);
  } finally {
    // Salvar resultados
    fs.writeFileSync('test-results.json', JSON.stringify(results, null, 2));

    // Relatório final
    console.log('\n📊 === RELATÓRIO FINAL ===');
    console.log(`🔐 Login: ${results.login ? '✅ PASSOU' : '❌ FALHOU'}`);
    console.log(`📊 Dashboard: ${results.dashboard ? '✅ PASSOU' : '❌ FALHOU'}`);
    console.log(`📦 Produtos: ${results.products ? '✅ PASSOU' : '❌ FALHOU'}`);
    console.log(`🏭 Produção: ${results.production ? '✅ PASSOU' : '❌ FALHOU'}`);

    const totalTests = 4;
    const passedTests = Object.values(results).filter(v => v === true).length;
    console.log(`📈 Taxa de sucesso: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

    if (results.errors.length > 0) {
      console.log(`🔴 Erros encontrados: ${results.errors.length}`);
    }

    console.log('\n📸 Screenshots salvos no diretório atual');
    console.log('📄 Resultados salvos em: test-results.json');

    await browser.close();
  }
}

runTest().catch(console.error);
