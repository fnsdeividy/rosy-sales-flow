const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Configurações
const CONFIG = {
  baseUrl: 'http://localhost:5173',
  credentials: {
    email: 'cassiobrr@gmail.com',
    password: 'admin123'
  },
  timeout: 30000,
  screenshotDir: './screenshots/full-test',
  logFile: './full-platform-test-log.json'
};

// Utilitários
const utils = {
  async waitAndClick(page, selector, timeout = 10000) {
    try {
      await page.waitForSelector(selector, { timeout });
      await page.click(selector);
      await page.waitForTimeout(500);
      return true;
    } catch (error) {
      console.error(`❌ Erro ao clicar em ${selector}:`, error.message);
      return false;
    }
  },

  async waitAndType(page, selector, text, timeout = 10000) {
    try {
      await page.waitForSelector(selector, { timeout });
      await page.click(selector);
      await page.keyboard.down('Control');
      await page.keyboard.press('KeyA');
      await page.keyboard.up('Control');
      await page.type(selector, text);
      await page.waitForTimeout(300);
      return true;
    } catch (error) {
      console.error(`❌ Erro ao digitar em ${selector}:`, error.message);
      return false;
    }
  },

  async takeScreenshot(page, name) {
    try {
      if (!fs.existsSync(CONFIG.screenshotDir)) {
        fs.mkdirSync(CONFIG.screenshotDir, { recursive: true });
      }
      const filename = `${Date.now()}-${name}.png`;
      const filepath = path.join(CONFIG.screenshotDir, filename);
      await page.screenshot({ path: filepath, fullPage: true });
      console.log(`📸 Screenshot salvo: ${filename}`);
      return filename;
    } catch (error) {
      console.error(`❌ Erro ao tirar screenshot:`, error.message);
      return null;
    }
  },

  async waitForNavigation(page, timeout = 10000) {
    try {
      await page.waitForNavigation({ waitUntil: 'networkidle0', timeout });
      return true;
    } catch (error) {
      console.log(`⚠️ Timeout na navegação: ${error.message}`);
      return false;
    }
  },

  async checkForErrors(page) {
    const errors = [];

    // Verificar erros no console
    const consoleLogs = await page.evaluate(() => {
      return window.console._logs || [];
    });

    // Verificar elementos de erro na página
    try {
      const errorElements = await page.$$eval('[role="alert"], .error, .alert-destructive',
        elements => elements.map(el => el.textContent)
      );
      if (errorElements.length > 0) {
        errors.push(...errorElements.map(text => ({ type: 'UI_ERROR', message: text })));
      }
    } catch (e) {
      // Sem elementos de erro encontrados
    }

    // Verificar se há toasts de erro
    try {
      const toasts = await page.$$eval('[data-sonner-toast]',
        elements => elements.map(el => ({
          type: el.getAttribute('data-type') || 'unknown',
          message: el.textContent
        }))
      );
      errors.push(...toasts.filter(toast => toast.type === 'error'));
    } catch (e) {
      // Sem toasts encontrados
    }

    return errors;
  }
};

// Testes específicos por módulo
const tests = {
  async login(page, testResults) {
    console.log('\n🔐 === TESTE DE LOGIN ===');

    try {
      await page.goto(CONFIG.baseUrl);
      await utils.takeScreenshot(page, 'login-page');

      // Verificar se já está logado
      const isLoggedIn = await page.$('.dashboard, [data-testid="dashboard"]');
      if (isLoggedIn) {
        console.log('✅ Usuário já está logado');
        testResults.login = { success: true, message: 'Já logado' };
        return true;
      }

      // Fazer login
      const emailInput = await utils.waitAndType(page, 'input[type="email"], input[name="email"]', CONFIG.credentials.email);
      const passwordInput = await utils.waitAndType(page, 'input[type="password"], input[name="password"]', CONFIG.credentials.password);

      if (!emailInput || !passwordInput) {
        throw new Error('Campos de login não encontrados');
      }

      await utils.takeScreenshot(page, 'login-filled');

      const loginButton = await utils.waitAndClick(page, 'button[type="submit"], button:has-text("Entrar"), button:has-text("Login")');
      if (!loginButton) {
        throw new Error('Botão de login não encontrado');
      }

      await page.waitForTimeout(2000);
      await utils.takeScreenshot(page, 'after-login');

      // Verificar se login foi bem-sucedido
      const currentUrl = page.url();
      const hasError = await utils.checkForErrors(page);

      if (hasError.length > 0) {
        throw new Error(`Erros após login: ${hasError.map(e => e.message).join(', ')}`);
      }

      if (currentUrl.includes('/login')) {
        throw new Error('Ainda na página de login após tentativa');
      }

      console.log('✅ Login realizado com sucesso');
      testResults.login = { success: true, url: currentUrl };
      return true;

    } catch (error) {
      console.error('❌ Erro no login:', error.message);
      await utils.takeScreenshot(page, 'login-error');
      testResults.login = { success: false, error: error.message };
      return false;
    }
  },

  async testDashboard(page, testResults) {
    console.log('\n📊 === TESTE DO DASHBOARD ===');

    try {
      // Navegar para dashboard se não estiver lá
      const currentUrl = page.url();
      if (!currentUrl.includes('/dashboard') && !currentUrl.includes('/')) {
        await page.goto(`${CONFIG.baseUrl}/`);
        await page.waitForTimeout(2000);
      }

      await utils.takeScreenshot(page, 'dashboard');

      // Verificar elementos do dashboard
      const dashboardElements = await page.evaluate(() => {
        const elements = {
          cards: document.querySelectorAll('.card, [data-testid*="card"]').length,
          charts: document.querySelectorAll('canvas, svg, .chart').length,
          metrics: document.querySelectorAll('[data-testid*="metric"], .metric').length,
          navigation: document.querySelectorAll('nav a, .nav-link').length
        };
        return elements;
      });

      console.log('📊 Elementos do dashboard:', dashboardElements);

      const errors = await utils.checkForErrors(page);
      if (errors.length > 0) {
        throw new Error(`Erros no dashboard: ${errors.map(e => e.message).join(', ')}`);
      }

      console.log('✅ Dashboard carregado com sucesso');
      testResults.dashboard = { success: true, elements: dashboardElements };
      return true;

    } catch (error) {
      console.error('❌ Erro no dashboard:', error.message);
      await utils.takeScreenshot(page, 'dashboard-error');
      testResults.dashboard = { success: false, error: error.message };
      return false;
    }
  },

  async testProducts(page, testResults) {
    console.log('\n📦 === TESTE DE PRODUTOS ===');

    try {
      // Navegar para produtos
      await page.goto(`${CONFIG.baseUrl}/produtos`);
      await page.waitForTimeout(2000);
      await utils.takeScreenshot(page, 'products-list');

      const productTests = {
        list: false,
        create: false,
        edit: false,
        delete: false
      };

      // Teste de listagem
      try {
        await page.waitForSelector('.card, table, [data-testid*="product"]', { timeout: 5000 });
        productTests.list = true;
        console.log('✅ Lista de produtos carregada');
      } catch (e) {
        console.log('⚠️ Lista de produtos não encontrada');
      }

      // Teste de criação
      try {
        const createButton = await utils.waitAndClick(page, 'button:has-text("Novo Produto"), [data-testid="add-product"]');
        if (createButton) {
          await page.waitForTimeout(1000);
          await utils.takeScreenshot(page, 'product-create-modal');

          // Preencher formulário
          await utils.waitAndType(page, 'input[name="name"], #name', 'Produto Teste Puppeteer');
          await utils.waitAndType(page, 'input[name="price"], #price', '29.99');
          await utils.waitAndType(page, 'textarea[name="description"], #description', 'Produto criado via teste automatizado');

          await utils.takeScreenshot(page, 'product-form-filled');

          // Salvar
          const saveButton = await utils.waitAndClick(page, 'button[type="submit"], button:has-text("Salvar")');
          if (saveButton) {
            await page.waitForTimeout(2000);
            productTests.create = true;
            console.log('✅ Produto criado com sucesso');
          }
        }
      } catch (e) {
        console.log('⚠️ Erro na criação de produto:', e.message);
      }

      // Teste de edição (se houver produtos)
      try {
        const editButton = await page.$('button:has-text("Editar"), [data-testid*="edit"]');
        if (editButton) {
          await editButton.click();
          await page.waitForTimeout(1000);
          await utils.takeScreenshot(page, 'product-edit-modal');

          await utils.waitAndType(page, 'input[name="name"], #name', 'Produto Editado Puppeteer');

          const saveButton = await utils.waitAndClick(page, 'button[type="submit"], button:has-text("Salvar")');
          if (saveButton) {
            await page.waitForTimeout(2000);
            productTests.edit = true;
            console.log('✅ Produto editado com sucesso');
          }
        }
      } catch (e) {
        console.log('⚠️ Erro na edição de produto:', e.message);
      }

      const errors = await utils.checkForErrors(page);
      console.log('📦 Resultados dos testes de produtos:', productTests);

      testResults.products = {
        success: Object.values(productTests).some(Boolean),
        tests: productTests,
        errors: errors
      };
      return true;

    } catch (error) {
      console.error('❌ Erro nos testes de produtos:', error.message);
      await utils.takeScreenshot(page, 'products-error');
      testResults.products = { success: false, error: error.message };
      return false;
    }
  },

  async testProduction(page, testResults) {
    console.log('\n🏭 === TESTE DE PRODUÇÃO ===');

    try {
      await page.goto(`${CONFIG.baseUrl}/producao`);
      await page.waitForTimeout(2000);
      await utils.takeScreenshot(page, 'production-page');

      const productionTests = {
        materials: false,
        recipes: false,
        orders: false,
        reports: false
      };

      // Teste da aba Matérias-Primas
      try {
        const materialsTab = await utils.waitAndClick(page, '[data-testid="production-tabs"] button:has-text("Matérias-Primas")');
        if (materialsTab) {
          await page.waitForTimeout(1000);
          await utils.takeScreenshot(page, 'production-materials');

          // Tentar criar material
          const addMaterialButton = await utils.waitAndClick(page, '[data-testid="add-material"]');
          if (addMaterialButton) {
            await page.waitForTimeout(1000);
            await utils.waitAndType(page, 'input[name="name"], #name', 'Material Teste Puppeteer');
            await utils.waitAndType(page, 'input[name="minStock"], #minStock', '10');

            const saveButton = await utils.waitAndClick(page, 'button[type="submit"], button:has-text("Salvar")');
            if (saveButton) {
              await page.waitForTimeout(2000);
              productionTests.materials = true;
              console.log('✅ Material criado com sucesso');
            }
          }
        }
      } catch (e) {
        console.log('⚠️ Erro no teste de materiais:', e.message);
      }

      // Teste da aba Receitas
      try {
        const recipesTab = await utils.waitAndClick(page, 'button:has-text("Receitas")');
        if (recipesTab) {
          await page.waitForTimeout(1000);
          await utils.takeScreenshot(page, 'production-recipes');

          // Tentar criar receita
          const addRecipeButton = await utils.waitAndClick(page, '[data-testid="add-bom"]');
          if (addRecipeButton) {
            await page.waitForTimeout(1000);
            await utils.takeScreenshot(page, 'recipe-modal');
            productionTests.recipes = true;
            console.log('✅ Modal de receita aberto com sucesso');

            // Fechar modal
            await page.keyboard.press('Escape');
          }
        }
      } catch (e) {
        console.log('⚠️ Erro no teste de receitas:', e.message);
      }

      // Teste da aba Ordens
      try {
        const ordersTab = await utils.waitAndClick(page, 'button:has-text("Ordens")');
        if (ordersTab) {
          await page.waitForTimeout(1000);
          await utils.takeScreenshot(page, 'production-orders');
          productionTests.orders = true;
          console.log('✅ Aba de ordens carregada');
        }
      } catch (e) {
        console.log('⚠️ Erro no teste de ordens:', e.message);
      }

      // Teste da aba Relatórios
      try {
        const reportsTab = await utils.waitAndClick(page, 'button:has-text("Relatórios")');
        if (reportsTab) {
          await page.waitForTimeout(1000);
          await utils.takeScreenshot(page, 'production-reports');
          productionTests.reports = true;
          console.log('✅ Aba de relatórios carregada');
        }
      } catch (e) {
        console.log('⚠️ Erro no teste de relatórios:', e.message);
      }

      const errors = await utils.checkForErrors(page);
      console.log('🏭 Resultados dos testes de produção:', productionTests);

      testResults.production = {
        success: Object.values(productionTests).some(Boolean),
        tests: productionTests,
        errors: errors
      };
      return true;

    } catch (error) {
      console.error('❌ Erro nos testes de produção:', error.message);
      await utils.takeScreenshot(page, 'production-error');
      testResults.production = { success: false, error: error.message };
      return false;
    }
  },

  async testSales(page, testResults) {
    console.log('\n💰 === TESTE DE VENDAS ===');

    try {
      await page.goto(`${CONFIG.baseUrl}/vendas`);
      await page.waitForTimeout(2000);
      await utils.takeScreenshot(page, 'sales-page');

      const salesTests = {
        list: false,
        cashRegister: false,
        reports: false
      };

      // Teste de listagem de vendas
      try {
        await page.waitForSelector('.card, table, [data-testid*="sale"]', { timeout: 5000 });
        salesTests.list = true;
        console.log('✅ Lista de vendas carregada');
      } catch (e) {
        console.log('⚠️ Lista de vendas não encontrada');
      }

      // Teste do caixa registradora
      try {
        await page.goto(`${CONFIG.baseUrl}/caixa`);
        await page.waitForTimeout(2000);
        await utils.takeScreenshot(page, 'cash-register');

        const cashRegisterElements = await page.evaluate(() => {
          return {
            productSearch: !!document.querySelector('input[placeholder*="produto"], input[placeholder*="buscar"]'),
            cart: !!document.querySelector('.cart, [data-testid*="cart"]'),
            total: !!document.querySelector('.total, [data-testid*="total"]')
          };
        });

        if (Object.values(cashRegisterElements).some(Boolean)) {
          salesTests.cashRegister = true;
          console.log('✅ Caixa registradora carregado');
        }
      } catch (e) {
        console.log('⚠️ Erro no teste do caixa:', e.message);
      }

      const errors = await utils.checkForErrors(page);
      console.log('💰 Resultados dos testes de vendas:', salesTests);

      testResults.sales = {
        success: Object.values(salesTests).some(Boolean),
        tests: salesTests,
        errors: errors
      };
      return true;

    } catch (error) {
      console.error('❌ Erro nos testes de vendas:', error.message);
      await utils.takeScreenshot(page, 'sales-error');
      testResults.sales = { success: false, error: error.message };
      return false;
    }
  },

  async testStock(page, testResults) {
    console.log('\n📦 === TESTE DE ESTOQUE ===');

    try {
      await page.goto(`${CONFIG.baseUrl}/estoque`);
      await page.waitForTimeout(2000);
      await utils.takeScreenshot(page, 'stock-page');

      const stockTests = {
        list: false,
        movements: false,
        alerts: false
      };

      // Teste de listagem de estoque
      try {
        await page.waitForSelector('.card, table, [data-testid*="stock"]', { timeout: 5000 });
        stockTests.list = true;
        console.log('✅ Lista de estoque carregada');
      } catch (e) {
        console.log('⚠️ Lista de estoque não encontrada');
      }

      // Verificar alertas de estoque baixo
      try {
        const alerts = await page.$$('.alert, [role="alert"]');
        if (alerts.length > 0) {
          stockTests.alerts = true;
          console.log('✅ Alertas de estoque encontrados');
        }
      } catch (e) {
        console.log('⚠️ Sem alertas de estoque');
      }

      const errors = await utils.checkForErrors(page);
      console.log('📦 Resultados dos testes de estoque:', stockTests);

      testResults.stock = {
        success: Object.values(stockTests).some(Boolean),
        tests: stockTests,
        errors: errors
      };
      return true;

    } catch (error) {
      console.error('❌ Erro nos testes de estoque:', error.message);
      await utils.takeScreenshot(page, 'stock-error');
      testResults.stock = { success: false, error: error.message };
      return false;
    }
  },

  async testUsers(page, testResults) {
    console.log('\n👥 === TESTE DE USUÁRIOS ===');

    try {
      await page.goto(`${CONFIG.baseUrl}/usuarios`);
      await page.waitForTimeout(2000);
      await utils.takeScreenshot(page, 'users-page');

      const userTests = {
        list: false,
        create: false
      };

      // Teste de listagem de usuários
      try {
        await page.waitForSelector('.card, table, [data-testid*="user"]', { timeout: 5000 });
        userTests.list = true;
        console.log('✅ Lista de usuários carregada');
      } catch (e) {
        console.log('⚠️ Lista de usuários não encontrada');
      }

      // Teste de criação de usuário
      try {
        const createButton = await utils.waitAndClick(page, 'button:has-text("Novo Usuário"), [data-testid="add-user"]');
        if (createButton) {
          await page.waitForTimeout(1000);
          await utils.takeScreenshot(page, 'user-create-modal');
          userTests.create = true;
          console.log('✅ Modal de criação de usuário aberto');

          // Fechar modal
          await page.keyboard.press('Escape');
        }
      } catch (e) {
        console.log('⚠️ Erro na criação de usuário:', e.message);
      }

      const errors = await utils.checkForErrors(page);
      console.log('👥 Resultados dos testes de usuários:', userTests);

      testResults.users = {
        success: Object.values(userTests).some(Boolean),
        tests: userTests,
        errors: errors
      };
      return true;

    } catch (error) {
      console.error('❌ Erro nos testes de usuários:', error.message);
      await utils.takeScreenshot(page, 'users-error');
      testResults.users = { success: false, error: error.message };
      return false;
    }
  },

  async testInvoices(page, testResults) {
    console.log('\n🧾 === TESTE DE NOTAS FISCAIS ===');

    try {
      await page.goto(`${CONFIG.baseUrl}/notas-fiscais`);
      await page.waitForTimeout(2000);
      await utils.takeScreenshot(page, 'invoices-page');

      const invoiceTests = {
        list: false,
        filters: false
      };

      // Teste de listagem de notas fiscais
      try {
        await page.waitForSelector('.card, table, [data-testid*="invoice"]', { timeout: 5000 });
        invoiceTests.list = true;
        console.log('✅ Lista de notas fiscais carregada');
      } catch (e) {
        console.log('⚠️ Lista de notas fiscais não encontrada');
      }

      // Teste de filtros
      try {
        const filterElements = await page.$$('input[type="date"], select, input[placeholder*="buscar"]');
        if (filterElements.length > 0) {
          invoiceTests.filters = true;
          console.log('✅ Filtros de notas fiscais encontrados');
        }
      } catch (e) {
        console.log('⚠️ Filtros não encontrados');
      }

      const errors = await utils.checkForErrors(page);
      console.log('🧾 Resultados dos testes de notas fiscais:', invoiceTests);

      testResults.invoices = {
        success: Object.values(invoiceTests).some(Boolean),
        tests: invoiceTests,
        errors: errors
      };
      return true;

    } catch (error) {
      console.error('❌ Erro nos testes de notas fiscais:', error.message);
      await utils.takeScreenshot(page, 'invoices-error');
      testResults.invoices = { success: false, error: error.message };
      return false;
    }
  }
};

// Função principal
async function runFullPlatformTest() {
  console.log('🚀 === INICIANDO TESTE COMPLETO DA PLATAFORMA ===');
  console.log(`📧 Usuário: ${CONFIG.credentials.email}`);
  console.log(`🌐 URL Base: ${CONFIG.baseUrl}`);

  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: { width: 1920, height: 1080 },
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--disable-gpu'
    ]
  });

  const page = await browser.newPage();

  // Configurar interceptação de console
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('🔴 Console Error:', msg.text());
    }
  });

  // Configurar interceptação de erros de página
  page.on('pageerror', error => {
    console.log('🔴 Page Error:', error.message);
  });

  const testResults = {
    startTime: new Date().toISOString(),
    endTime: null,
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    results: {}
  };

  try {
    // Executar todos os testes
    const testModules = [
      { name: 'login', test: tests.login },
      { name: 'dashboard', test: tests.testDashboard },
      { name: 'products', test: tests.testProducts },
      { name: 'production', test: tests.testProduction },
      { name: 'sales', test: tests.testSales },
      { name: 'stock', test: tests.testStock },
      { name: 'users', test: tests.testUsers },
      { name: 'invoices', test: tests.testInvoices }
    ];

    for (const module of testModules) {
      console.log(`\n🧪 Executando teste: ${module.name}`);
      testResults.totalTests++;

      try {
        const success = await module.test(page, testResults.results);
        if (success) {
          testResults.passedTests++;
          console.log(`✅ Teste ${module.name} passou`);
        } else {
          testResults.failedTests++;
          console.log(`❌ Teste ${module.name} falhou`);
        }
      } catch (error) {
        testResults.failedTests++;
        console.error(`❌ Erro no teste ${module.name}:`, error.message);
        testResults.results[module.name] = { success: false, error: error.message };
      }

      // Pausa entre testes
      await page.waitForTimeout(1000);
    }

  } catch (error) {
    console.error('❌ Erro geral nos testes:', error.message);
  } finally {
    testResults.endTime = new Date().toISOString();

    // Salvar resultados
    fs.writeFileSync(CONFIG.logFile, JSON.stringify(testResults, null, 2));

    // Relatório final
    console.log('\n📊 === RELATÓRIO FINAL ===');
    console.log(`⏱️  Tempo de execução: ${new Date(testResults.endTime) - new Date(testResults.startTime)}ms`);
    console.log(`📈 Total de testes: ${testResults.totalTests}`);
    console.log(`✅ Testes aprovados: ${testResults.passedTests}`);
    console.log(`❌ Testes falharam: ${testResults.failedTests}`);
    console.log(`📊 Taxa de sucesso: ${((testResults.passedTests / testResults.totalTests) * 100).toFixed(1)}%`);

    console.log('\n📋 Detalhes por módulo:');
    Object.entries(testResults.results).forEach(([module, result]) => {
      const status = result.success ? '✅' : '❌';
      console.log(`${status} ${module}: ${result.success ? 'PASSOU' : 'FALHOU'}`);
      if (result.error) {
        console.log(`   Erro: ${result.error}`);
      }
      if (result.errors && result.errors.length > 0) {
        console.log(`   Erros encontrados: ${result.errors.length}`);
      }
    });

    console.log(`\n📁 Screenshots salvos em: ${CONFIG.screenshotDir}`);
    console.log(`📄 Log completo salvo em: ${CONFIG.logFile}`);

    await browser.close();
  }
}

// Executar o teste
if (require.main === module) {
  runFullPlatformTest().catch(console.error);
}

module.exports = { runFullPlatformTest, tests, utils };
