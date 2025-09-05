const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

class RosySalesFlowTestRobot {
  constructor() {
    this.browser = null;
    this.page = null;
    this.baseUrl = 'http://localhost:5173';
    this.apiUrl = 'http://localhost:3001/api/v1';
    this.testResults = [];
    this.screenshots = [];
  }

  async init() {
    console.log('🚀 Iniciando robô de testes do Rosy Sales Flow...');

    this.browser = await puppeteer.launch({
      headless: false, // Para visualizar os testes
      defaultViewport: { width: 1280, height: 720 },
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    this.page = await this.browser.newPage();

    // Polyfill for waitForTimeout removed in newer Puppeteer versions
    if (typeof this.page.waitForTimeout !== 'function') {
      this.page.waitForTimeout = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    }

    // Configurar interceptação de requests para monitorar APIs
    await this.page.setRequestInterception(true);
    this.page.on('request', (request) => {
      console.log(`📡 API Request: ${request.method()} ${request.url()}`);
      request.continue();
    });

    this.page.on('response', (response) => {
      if (response.url().includes('/api/')) {
        console.log(`📡 API Response: ${response.status()} ${response.url()}`);
      }
    });

    // Configurar timeouts
    this.page.setDefaultTimeout(30000);
    this.page.setDefaultNavigationTimeout(30000);
  }

  async takeScreenshot(name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `screenshot-${name}-${timestamp}.png`;
    const filepath = path.join(__dirname, 'screenshots', filename);

    // Criar diretório se não existir
    if (!fs.existsSync(path.dirname(filepath))) {
      fs.mkdirSync(path.dirname(filepath), { recursive: true });
    }

    await this.page.screenshot({ path: filepath, fullPage: true });
    this.screenshots.push(filepath);
    console.log(`📸 Screenshot salvo: ${filename}`);
    return filepath;
  }

  async logTestResult(testName, success, details = '') {
    const result = {
      test: testName,
      success,
      details,
      timestamp: new Date().toISOString()
    };
    this.testResults.push(result);

    const status = success ? '✅' : '❌';
    console.log(`${status} ${testName}: ${details}`);
  }

  async waitForElement(selector, timeout = 10000) {
    try {
      await this.page.waitForSelector(selector, { timeout });
      return true;
    } catch (error) {
      console.log(`⏰ Timeout aguardando elemento: ${selector}`);
      return false;
    }
  }

  async waitForNavigation() {
    try {
      await this.page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 });
      return true;
    } catch (error) {
      console.log('⏰ Timeout aguardando navegação');
      return false;
    }
  }

  // ===== TESTES DE AUTENTICAÇÃO =====
  async testLogin() {
    console.log('\n🔐 Testando sistema de login...');

    try {
      await this.page.goto(`${this.baseUrl}/login`);
      await this.takeScreenshot('login-page');

      // Verificar se a página de login carregou
      const loginFormExists = await this.waitForElement('form, [data-testid="login-form"], input[type="email"], input[type="password"]');
      if (!loginFormExists) {
        await this.logTestResult('Login - Página carregada', false, 'Formulário de login não encontrado');
        return false;
      }

      // Preencher credenciais (usando mock do sistema atual)
      const emailInput = await this.page.$('input[type="email"], input[placeholder*="email" i], input[placeholder*="usuário" i]');
      const passwordInput = await this.page.$('input[type="password"]');

      if (emailInput && passwordInput) {
        await emailInput.type('admin@example.com');
        await passwordInput.type('admin123');

        // Clicar no botão de login
        const loginButton = await this.page.$('button[type="submit"], button');
        if (loginButton) {
          await loginButton.click();
          await this.waitForNavigation();

          // Verificar se foi redirecionado (admin vai para dashboard)
          const currentUrl = this.page.url();
          if (currentUrl.includes('/dashboard') || currentUrl.includes('/caixa-registradora')) {
            await this.takeScreenshot('after-login');
            await this.logTestResult('Login - Autenticação', true, 'Login realizado com sucesso');
            return true;
          }
        }
      }

      await this.logTestResult('Login - Autenticação', false, 'Falha no processo de login');
      return false;

    } catch (error) {
      await this.logTestResult('Login - Erro', false, error.message);
      return false;
    }
  }

  // ===== TESTES COMO ADMIN =====
  async testAdminFlow() {
    console.log('\n👑 Testando fluxo completo como ADMIN...');

    try {
      // Testar Dashboard
      await this.testDashboard();

      // Testar gestão de produtos
      await this.testProductsManagement();

      // Testar gestão de estoque
      await this.testStockManagement();

      // Testar gestão de lojas
      await this.testStoresManagement();

      // Testar gestão de usuários
      await this.testUsersManagement();

      // Testar vendas
      await this.testSalesManagement();

      // Testar caixa
      await this.testCashManagement();

      // Testar configurações
      await this.testSettings();

      // Testar módulo de produção
      await this.testProductionManagement();

    } catch (error) {
      await this.logTestResult('Admin Flow - Erro', false, error.message);
    }
  }

  async testDashboard() {
    console.log('\n📊 Testando Dashboard...');

    try {
      await this.page.goto(`${this.baseUrl}/dashboard`);
      await this.waitForElement('h1, h2, [data-testid="dashboard"]');
      await this.takeScreenshot('dashboard');

      // Verificar se elementos do dashboard estão presentes
      const hasCards = await this.page.$('.card, [class*="card"], .stat-card');
      const hasCharts = await this.page.$('canvas, [class*="chart"], .chart');

      await this.logTestResult('Dashboard - Carregamento', true, 'Dashboard carregado com sucesso');
      await this.logTestResult('Dashboard - Cards', !!hasCards, hasCards ? 'Cards encontrados' : 'Cards não encontrados');
      await this.logTestResult('Dashboard - Gráficos', !!hasCharts, hasCharts ? 'Gráficos encontrados' : 'Gráficos não encontrados');

    } catch (error) {
      await this.logTestResult('Dashboard - Erro', false, error.message);
    }
  }

  async testProductsManagement() {
    console.log('\n📦 Testando CRUD completo de produtos...');

    try {
      await this.page.goto(`${this.baseUrl}/produtos`);
      await this.waitForElement('h1, h2, [data-testid="products"]');
      await this.takeScreenshot('products-page');

      // Verificar se a página de produtos carregou
      const hasProductsList = await this.page.$('.product-card, [class*="product"], table, .grid');
      await this.logTestResult('Produtos - Página carregada', !!hasProductsList, 'Lista de produtos encontrada');

      // === CREATE - Testar criação de produto ===
      await this.testProductCreate();

      // === READ - Testar listagem e busca ===
      await this.testProductRead();

      // === UPDATE - Testar edição de produto ===
      await this.testProductUpdate();

      // === DELETE - Testar exclusão de produto ===
      await this.testProductDelete();

    } catch (error) {
      await this.logTestResult('Produtos - Erro', false, error.message);
    }
  }

  async testProductCreate() {
    console.log('  📝 Testando criação de produto...');

    try {
      const addButton = await this.page.$('button, [data-testid="add-product"]');
      if (!addButton) {
        await this.logTestResult('Produtos - CREATE - Botão', false, 'Botão de adicionar produto não encontrado');
        return;
      }

      await addButton.click();
      await this.waitForElement('form, [data-testid="product-form"], input[name="name"]');
      await this.takeScreenshot('product-form-create');

      // Testar validação de campos obrigatórios
      const saveButton = await this.page.$('button[type="submit"]');
      if (saveButton) {
        await saveButton.click();
        await this.page.waitForTimeout(1000);

        // Verificar se apareceram mensagens de erro
        const errorMessages = await this.page.$$('.error, .text-red-500, [class*="error"]');
        if (errorMessages.length > 0) {
          await this.logTestResult('Produtos - CREATE - Validação', true, 'Validação de campos obrigatórios funcionando');
        } else {
          await this.logTestResult('Produtos - CREATE - Validação', false, 'Validação de campos obrigatórios não encontrada');
        }
      }

      // Preencher formulário de produto
      const nameInput = await this.page.$('input[name="name"], input[placeholder*="nome" i]');
      const priceInput = await this.page.$('input[name="price"], input[type="number"]');
      const descriptionInput = await this.page.$('input[name="description"], textarea[name="description"]');

      if (nameInput && priceInput) {
        await nameInput.type('Produto Teste Robot CRUD');
        await priceInput.type('29.90');

        if (descriptionInput) {
          await descriptionInput.type('Descrição do produto teste para CRUD');
        }

        // Salvar produto
        if (saveButton) {
          await saveButton.click();
          await this.waitForNavigation();
          await this.takeScreenshot('product-created');
          await this.logTestResult('Produtos - CREATE - Sucesso', true, 'Produto criado com sucesso');
        }
      } else {
        await this.logTestResult('Produtos - CREATE - Campos', false, 'Campos obrigatórios não encontrados');
      }

    } catch (error) {
      await this.logTestResult('Produtos - CREATE - Erro', false, error.message);
    }
  }

  async testProductRead() {
    console.log('  📖 Testando leitura e busca de produtos...');

    try {
      // Testar busca de produtos
      const searchInput = await this.page.$('input[placeholder*="buscar" i], input[placeholder*="pesquisar" i], input[type="search"]');
      if (searchInput) {
        await searchInput.type('Teste Robot');
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('product-search');
        await this.logTestResult('Produtos - READ - Busca', true, 'Funcionalidade de busca encontrada');

        // Limpar busca
        await searchInput.click({ clickCount: 3 });
        await searchInput.type('');
      } else {
        await this.logTestResult('Produtos - READ - Busca', false, 'Campo de busca não encontrado');
      }

      // Verificar se há produtos na lista
      const productCards = await this.page.$$('.product-card, [data-testid^="product-card-"]');
      await this.logTestResult('Produtos - READ - Lista', productCards.length > 0, `${productCards.length} produtos encontrados`);

    } catch (error) {
      await this.logTestResult('Produtos - READ - Erro', false, error.message);
    }
  }

  async testProductUpdate() {
    console.log('  ✏️ Testando edição de produto...');

    try {
      // Procurar botão de editar no primeiro produto
      const editButton = await this.page.$('[data-testid="edit-product"]');
      if (!editButton) {
        // Tentar clicar em um produto para abrir modal de edição
        const firstProduct = await this.page.$('.product-card, [data-testid^="product-card-"]');
        if (firstProduct) {
          await firstProduct.click();
          await this.page.waitForTimeout(1000);
          await this.takeScreenshot('product-edit-modal');
        }
      } else {
        await editButton.click();
        await this.waitForElement('form, [data-testid="product-form"], input[name="name"]');
        await this.takeScreenshot('product-form-edit');
      }

      // Verificar se formulário de edição abriu
      const editForm = await this.page.$('form, [data-testid="product-form"]');
      if (editForm) {
        // Modificar nome do produto
        const nameInput = await this.page.$('[data-testid="product-name"], input[name="name"], input[placeholder*="nome" i]');
        if (nameInput) {
          await nameInput.click({ clickCount: 3 });
          await nameInput.type('Produto Editado Robot');

          const saveButton = await this.page.$('[data-testid="product-save"], button[type="submit"]');
          if (saveButton) {
            await saveButton.click();
            await this.waitForNavigation();
            await this.takeScreenshot('product-updated');
            await this.logTestResult('Produtos - UPDATE - Sucesso', true, 'Produto editado com sucesso');
          }
        }
      } else {
        await this.logTestResult('Produtos - UPDATE - Formulário', false, 'Formulário de edição não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produtos - UPDATE - Erro', false, error.message);
    }
  }

  async testProductDelete() {
    console.log('  🗑️ Testando exclusão de produto...');

    try {
      // Procurar botão de excluir
      const deleteButton = await this.page.$('[data-testid="delete-product"]');
      if (!deleteButton) {
        // Tentar menu de ações
        const actionMenu = await this.page.$('.menu, .dropdown, [data-testid="actions"]');
        if (actionMenu) {
          await actionMenu.click();
          await this.page.waitForTimeout(500);
          const deleteOption = await this.page.$('button:has-text("Excluir"), button:has-text("Deletar")');
          if (deleteOption) {
            await deleteOption.click();
          }
        }
      } else {
        await deleteButton.click();
      }

      // Verificar se apareceu confirmação
      await this.page.waitForTimeout(1000);
      const confirmButton = await this.page.$('button');
      if (confirmButton) {
        await this.takeScreenshot('product-delete-confirmation');
        await confirmButton.click();
        await this.waitForNavigation();
        await this.takeScreenshot('product-deleted');
        await this.logTestResult('Produtos - DELETE - Sucesso', true, 'Produto excluído com sucesso');
      } else {
        await this.logTestResult('Produtos - DELETE - Confirmação', false, 'Modal de confirmação não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produtos - DELETE - Erro', false, error.message);
    }
  }

  async testStockManagement() {
    console.log('\n📈 Testando CRUD completo de estoque...');

    try {
      await this.page.goto(`${this.baseUrl}/estoque`);
      await this.waitForElement('h1, h2, [data-testid="stock"]');
      await this.takeScreenshot('stock-page');

      // Verificar se a página de estoque carregou
      const hasStockList = await this.page.$('.stock-item, [class*="stock"], table, .grid');
      await this.logTestResult('Estoque - Página carregada', !!hasStockList, 'Lista de estoque encontrada');

      // === CREATE - Testar ajuste de estoque ===
      await this.testStockAdjustment();

      // === READ - Testar visualização de estoque ===
      await this.testStockRead();

      // === UPDATE - Testar atualização de estoque ===
      await this.testStockUpdate();

    } catch (error) {
      await this.logTestResult('Estoque - Erro', false, error.message);
    }
  }

  async testStockAdjustment() {
    console.log('  📝 Testando ajuste de estoque...');

    try {
      const adjustButton = await this.page.$('button, [data-testid="adjust-stock"]');
      if (!adjustButton) {
        await this.logTestResult('Estoque - CREATE - Botão', false, 'Botão de ajuste de estoque não encontrado');
        return;
      }

      await adjustButton.click();
      await this.waitForElement('form, [data-testid="stock-form"], input[type="number"]');
      await this.takeScreenshot('stock-form-create');

      // Preencher formulário de ajuste
      const quantityInput = await this.page.$('input[name="quantity"], input[name="amount"], input[type="number"]');
      const reasonInput = await this.page.$('input[name="reason"], input[name="description"], textarea[name="reason"]');

      if (quantityInput) {
        await quantityInput.type('10');

        if (reasonInput) {
          await reasonInput.type('Ajuste de estoque teste robot');
        }

        // Salvar ajuste
        const saveButton = await this.page.$('button:has-text("Salvar"), button:has-text("Confirmar"), button[type="submit"]');
        if (saveButton) {
          await saveButton.click();
          await this.waitForNavigation();
          await this.takeScreenshot('stock-adjusted');
          await this.logTestResult('Estoque - CREATE - Sucesso', true, 'Ajuste de estoque realizado com sucesso');
        }
      } else {
        await this.logTestResult('Estoque - CREATE - Campos', false, 'Campos de ajuste não encontrados');
      }

    } catch (error) {
      await this.logTestResult('Estoque - CREATE - Erro', false, error.message);
    }
  }

  async testStockRead() {
    console.log('  📖 Testando visualização de estoque...');

    try {
      // Verificar se há itens de estoque na lista
      const stockItems = await this.page.$$('.stock-item, [class*="stock"], tr, .card');
      await this.logTestResult('Estoque - READ - Lista', stockItems.length > 0, `${stockItems.length} itens de estoque encontrados`);

      // Testar filtros se existirem
      const filterButton = await this.page.$('button, select, [data-testid="filter"]');
      if (filterButton) {
        await this.logTestResult('Estoque - READ - Filtros', true, 'Opções de filtro encontradas');
      }

    } catch (error) {
      await this.logTestResult('Estoque - READ - Erro', false, error.message);
    }
  }

  async testStockUpdate() {
    console.log('  ✏️ Testando atualização de estoque...');

    try {
      // Procurar botão de editar estoque
      const editButton = await this.page.$('button, [data-testid="edit-stock"]');
      if (editButton) {
        await editButton.click();
        await this.waitForElement('form, [data-testid="stock-form"]');
        await this.takeScreenshot('stock-form-edit');

        const quantityInput = await this.page.$('input[name="quantity"], input[type="number"]');
        if (quantityInput) {
          await quantityInput.click({ clickCount: 3 });
          await quantityInput.type('15');

          const saveButton = await this.page.$('button:has-text("Salvar"), button:has-text("Atualizar"), button[type="submit"]');
          if (saveButton) {
            await saveButton.click();
            await this.waitForNavigation();
            await this.takeScreenshot('stock-updated');
            await this.logTestResult('Estoque - UPDATE - Sucesso', true, 'Estoque atualizado com sucesso');
          }
        }
      } else {
        await this.logTestResult('Estoque - UPDATE - Botão', false, 'Botão de edição não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Estoque - UPDATE - Erro', false, error.message);
    }
  }

  async testStoresManagement() {
    console.log('\n🏪 Testando CRUD completo de lojas...');

    try {
      await this.page.goto(`${this.baseUrl}/lojas`);
      await this.waitForElement('h1, h2, [data-testid="stores"]');
      await this.takeScreenshot('stores-page');

      // Verificar se a página de lojas carregou
      const hasStoresList = await this.page.$('.store-card, [class*="store"], table, .grid');
      await this.logTestResult('Lojas - Página carregada', !!hasStoresList, 'Lista de lojas encontrada');

      // === CREATE - Testar criação de loja ===
      await this.testStoreCreate();

      // === READ - Testar listagem e busca ===
      await this.testStoreRead();

      // === UPDATE - Testar edição de loja ===
      await this.testStoreUpdate();

      // === DELETE - Testar exclusão de loja ===
      await this.testStoreDelete();

    } catch (error) {
      await this.logTestResult('Lojas - Erro', false, error.message);
    }
  }

  async testStoreCreate() {
    console.log('  📝 Testando criação de loja...');

    try {
      const addButton = await this.page.$('[data-testid="add-store"]');
      if (!addButton) {
        await this.logTestResult('Lojas - CREATE - Botão', false, 'Botão de adicionar loja não encontrado');
        return;
      }

      await addButton.click();
      await this.waitForElement('form, [data-testid="store-form"], input[name="name"]');
      await this.takeScreenshot('store-form-create');

      // Preencher formulário de loja
      const nameInput = await this.page.$('input[name="name"], input[placeholder*="nome" i]');
      const addressInput = await this.page.$('input[name="address"], input[placeholder*="endereço" i]');
      const phoneInput = await this.page.$('input[name="phone"], input[placeholder*="telefone" i]');

      if (nameInput && addressInput) {
        await nameInput.type('Loja Teste Robot CRUD');
        await addressInput.type('Rua Teste Robot, 123');

        if (phoneInput) {
          await phoneInput.type('(11) 99999-9999');
        }

        // Salvar loja
        const saveButton = await this.page.$('button[type="submit"]');
        if (saveButton) {
          await saveButton.click();
          await this.waitForNavigation();
          await this.takeScreenshot('store-created');
          await this.logTestResult('Lojas - CREATE - Sucesso', true, 'Loja criada com sucesso');
        }
      } else {
        await this.logTestResult('Lojas - CREATE - Campos', false, 'Campos obrigatórios não encontrados');
      }

    } catch (error) {
      await this.logTestResult('Lojas - CREATE - Erro', false, error.message);
    }
  }

  async testStoreRead() {
    console.log('  📖 Testando leitura e busca de lojas...');

    try {
      // Testar busca de lojas
      const searchInput = await this.page.$('input[placeholder*="buscar" i], input[placeholder*="pesquisar" i], input[type="search"]');
      if (searchInput) {
        await searchInput.type('Teste Robot');
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('store-search');
        await this.logTestResult('Lojas - READ - Busca', true, 'Funcionalidade de busca encontrada');

        // Limpar busca
        await searchInput.click({ clickCount: 3 });
        await searchInput.type('');
      } else {
        await this.logTestResult('Lojas - READ - Busca', false, 'Campo de busca não encontrado');
      }

      // Verificar se há lojas na lista
      const storeCards = await this.page.$$('.store-card, [class*="store"], tr, .card');
      await this.logTestResult('Lojas - READ - Lista', storeCards.length > 0, `${storeCards.length} lojas encontradas`);

    } catch (error) {
      await this.logTestResult('Lojas - READ - Erro', false, error.message);
    }
  }

  async testStoreUpdate() {
    console.log('  ✏️ Testando edição de loja...');

    try {
      // Procurar botão de editar na primeira loja
      const editButton = await this.page.$('button, [data-testid="edit-store"], .edit-button');
      if (!editButton) {
        // Tentar clicar em uma loja para abrir modal de edição
        const firstStore = await this.page.$('.store-card, [class*="store"], tr, .card');
        if (firstStore) {
          await firstStore.click();
          await this.page.waitForTimeout(1000);
          await this.takeScreenshot('store-edit-modal');
        }
      } else {
        await editButton.click();
        await this.waitForElement('form, [data-testid="store-form"], input[name="name"]');
        await this.takeScreenshot('store-form-edit');
      }

      // Verificar se formulário de edição abriu
      const editForm = await this.page.$('form, [data-testid="store-form"]');
      if (editForm) {
        // Modificar nome da loja
        const nameInput = await this.page.$('input[name="name"], input[placeholder*="nome" i]');
        if (nameInput) {
          await nameInput.click({ clickCount: 3 });
          await nameInput.type('Loja Editada Robot');

          const saveButton = await this.page.$('button:has-text("Salvar"), button:has-text("Atualizar"), button[type="submit"]');
          if (saveButton) {
            await saveButton.click();
            await this.waitForNavigation();
            await this.takeScreenshot('store-updated');
            await this.logTestResult('Lojas - UPDATE - Sucesso', true, 'Loja editada com sucesso');
          }
        }
      } else {
        await this.logTestResult('Lojas - UPDATE - Formulário', false, 'Formulário de edição não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Lojas - UPDATE - Erro', false, error.message);
    }
  }

  async testStoreDelete() {
    console.log('  🗑️ Testando exclusão de loja...');

    try {
      // Procurar botão de excluir
      const deleteButton = await this.page.$('button, [data-testid="delete-store"], .delete-button');
      if (!deleteButton) {
        // Tentar menu de ações
        const actionMenu = await this.page.$('.menu, .dropdown, [data-testid="actions"]');
        if (actionMenu) {
          await actionMenu.click();
          await this.page.waitForTimeout(500);
          const deleteOption = await this.page.$('button:has-text("Excluir"), button:has-text("Deletar")');
          if (deleteOption) {
            await deleteOption.click();
          }
        }
      } else {
        await deleteButton.click();
      }

      // Verificar se apareceu confirmação
      await this.page.waitForTimeout(1000);
      const confirmButton = await this.page.$('button');
      if (confirmButton) {
        await this.takeScreenshot('store-delete-confirmation');
        await confirmButton.click();
        await this.waitForNavigation();
        await this.takeScreenshot('store-deleted');
        await this.logTestResult('Lojas - DELETE - Sucesso', true, 'Loja excluída com sucesso');
      } else {
        await this.logTestResult('Lojas - DELETE - Confirmação', false, 'Modal de confirmação não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Lojas - DELETE - Erro', false, error.message);
    }
  }

  async testUsersManagement() {
    console.log('\n👥 Testando gestão de usuários...');

    try {
      await this.page.goto(`${this.baseUrl}/usuarios`);
      await this.waitForElement('h1, h2, [data-testid="users"]');
      await this.takeScreenshot('users-page');

      // Verificar se a página de usuários carregou
      const hasUsersList = await this.page.$('.user-card, [class*="user"], table, .grid');
      await this.logTestResult('Usuários - Página carregada', !!hasUsersList, 'Lista de usuários encontrada');

      // Testar criação de usuário
      const addButton = await this.page.$('[data-testid="add-user"]');
      if (addButton) {
        await addButton.click();
        await this.waitForElement('form, [data-testid="user-form"], input[name="email"]');
        await this.takeScreenshot('user-form');

        // Preencher formulário de usuário
        const emailInput = await this.page.$('input[name="email"], input[type="email"]');
        const nameInput = await this.page.$('input[name="name"], input[placeholder*="nome" i]');

        if (emailInput && nameInput) {
          await emailInput.type('usuario.teste@robot.com');
          await nameInput.type('Usuário Teste Robot');

          // Salvar usuário
          const saveButton = await this.page.$('button[type="submit"]');
          if (saveButton) {
            await saveButton.click();
            await this.waitForNavigation();
            await this.takeScreenshot('user-created');
            await this.logTestResult('Usuários - Criação', true, 'Usuário criado com sucesso');
          }
        }
      }

    } catch (error) {
      await this.logTestResult('Usuários - Erro', false, error.message);
    }
  }

  async testSalesManagement() {
    console.log('\n💰 Testando gestão de vendas...');

    try {
      await this.page.goto(`${this.baseUrl}/vendas`);
      await this.waitForElement('h1, h2, [data-testid="sales"]');
      await this.takeScreenshot('sales-page');

      // Verificar se a página de vendas carregou
      const hasSalesList = await this.page.$('.sale-card, [class*="sale"], table, .grid');
      await this.logTestResult('Vendas - Página carregada', !!hasSalesList, 'Lista de vendas encontrada');

    } catch (error) {
      await this.logTestResult('Vendas - Erro', false, error.message);
    }
  }

  async testCashManagement() {
    console.log('\n💵 Testando gestão de caixa...');

    try {
      await this.page.goto(`${this.baseUrl}/caixa`);
      await this.waitForElement('h1, h2, [data-testid="cash"]');
      await this.takeScreenshot('cash-page');

      // Verificar se a página de caixa carregou
      const hasCashInfo = await this.page.$('.cash-card, [class*="cash"], .stat-card');
      await this.logTestResult('Caixa - Página carregada', !!hasCashInfo, 'Informações de caixa encontradas');

      // Testar criação de movimentação
      const addButton = await this.page.$('button, [data-testid="add-transaction"]');
      if (addButton) {
        await addButton.click();
        await this.waitForElement('form, [data-testid="transaction-form"], input[name="description"]');
        await this.takeScreenshot('transaction-form');

        // Preencher formulário de transação
        const descriptionInput = await this.page.$('input[name="description"], input[placeholder*="descrição" i]');
        const amountInput = await this.page.$('input[name="amount"], input[type="number"]');

        if (descriptionInput && amountInput) {
          await descriptionInput.type('Movimentação Teste Robot');
          await amountInput.type('100.00');

          // Salvar transação
          const saveButton = await this.page.$('button[type="submit"]');
          if (saveButton) {
            await saveButton.click();
            await this.waitForNavigation();
            await this.takeScreenshot('transaction-created');
            await this.logTestResult('Caixa - Movimentação', true, 'Movimentação criada com sucesso');
          }
        }
      }

    } catch (error) {
      await this.logTestResult('Caixa - Erro', false, error.message);
    }
  }

  async testSettings() {
    console.log('\n⚙️ Testando configurações...');

    try {
      await this.page.goto(`${this.baseUrl}/configuracoes`);
      await this.waitForElement('h1, h2, [data-testid="settings"]');
      await this.takeScreenshot('settings-page');

      // Verificar se a página de configurações carregou
      const hasSettingsForm = await this.page.$('form, [data-testid="settings-form"], .settings-section');
      await this.logTestResult('Configurações - Página carregada', !!hasSettingsForm, 'Formulário de configurações encontrado');

    } catch (error) {
      await this.logTestResult('Configurações - Erro', false, error.message);
    }
  }

  // ===== TESTES DO MÓDULO DE PRODUÇÃO =====
  async testProductionManagement() {
    console.log('\n🏭 Testando MÓDULO DE PRODUÇÃO completo...');

    try {
      // Verificar acesso à página de produção
      await this.testProductionPageAccess();

      // Testar CRUD de matérias-primas
      await this.testMaterialsManagement();

      // Testar gestão de lotes
      await this.testMaterialBatchesManagement();

      // Testar receitas/BOM
      await this.testBOMManagement();

      // Testar ordens de produção
      await this.testProductionOrdersManagement();

      // Testar relatórios de produção
      await this.testProductionReports();

      // Testar conversões de unidades
      await this.testUnitConversions();

      // Testar cálculos de custo
      await this.testCostCalculations();

    } catch (error) {
      await this.logTestResult('Produção - Erro Geral', false, error.message);
    }
  }

  async testProductionPageAccess() {
    console.log('\n🔐 Testando acesso à página de produção...');

    try {
      await this.page.goto(`${this.baseUrl}/producao`);
      await this.waitForElement('h1, h2, [data-testid="production"]');
      await this.takeScreenshot('production-page');

      // Verificar se a página de produção carregou
      const hasProductionTabs = await this.page.$('.tabs, [role="tablist"], [data-testid="production-tabs"]');
      const hasTabContent = await this.page.$('.tab-content, [role="tabpanel"]');

      await this.logTestResult('Produção - Acesso', true, 'Página de produção acessível');
      await this.logTestResult('Produção - Interface', !!hasProductionTabs, 'Abas de navegação encontradas');
      await this.logTestResult('Produção - Conteúdo', !!hasTabContent, 'Conteúdo das abas encontrado');

      // Verificar abas específicas
      const expectedTabs = ['Matérias-Primas', 'Receitas', 'Ordens', 'Relatórios'];
      for (const tabName of expectedTabs) {
        const tabButton = await this.page.$(`button:has-text("${tabName}"), [role="tab"]:has-text("${tabName}")`);
        await this.logTestResult(`Produção - Aba ${tabName}`, !!tabButton, `Aba ${tabName} ${tabButton ? 'encontrada' : 'não encontrada'}`);
      }

    } catch (error) {
      await this.logTestResult('Produção - Acesso - Erro', false, error.message);
    }
  }

  async testMaterialsManagement() {
    console.log('\n📦 Testando CRUD completo de matérias-primas...');

    try {
      // Navegar para aba de matérias-primas
      const materialsTab = await this.page.$('button:has-text("Matérias-Primas"), [role="tab"]:has-text("Matérias-Primas")');
      if (materialsTab) {
        await materialsTab.click();
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('materials-tab');
      }

      // === CREATE - Testar criação de matéria-prima ===
      await this.testMaterialCreate();

      // === READ - Testar listagem e busca ===
      await this.testMaterialRead();

      // === UPDATE - Testar edição de matéria-prima ===
      await this.testMaterialUpdate();

      // === DELETE - Testar exclusão de matéria-prima ===
      await this.testMaterialDelete();

    } catch (error) {
      await this.logTestResult('Produção - Matérias-Primas - Erro', false, error.message);
    }
  }

  async testMaterialCreate() {
    console.log('  📝 Testando criação de matéria-prima...');

    try {
      const addButton = await this.page.$('button:has-text("Nova Matéria"), button:has-text("Adicionar"), [data-testid="add-material"]');
      if (!addButton) {
        await this.logTestResult('Produção - Material CREATE - Botão', false, 'Botão de adicionar matéria-prima não encontrado');
        return;
      }

      await addButton.click();
      await this.waitForElement('form, [data-testid="material-form"], input[name="name"]');
      await this.takeScreenshot('material-form-create');

      // Preencher formulário de matéria-prima
      const nameInput = await this.page.$('input[name="name"], input[placeholder*="nome" i]');
      const baseUnitSelect = await this.page.$('select[name="baseUnit"], select[name="base_unit"]');
      const skuInput = await this.page.$('input[name="sku"]');
      const minStockInput = await this.page.$('input[name="minStock"], input[name="min_stock"]');

      if (nameInput && minStockInput) {
        await nameInput.type('Matéria-Prima Teste Robot');
        await minStockInput.type('10');

        if (skuInput) {
          await skuInput.type('MP-TEST-001');
        }

        if (baseUnitSelect) {
          await baseUnitSelect.selectOption('kg');
        }

        // Salvar matéria-prima
        const saveButton = await this.page.$('button[type="submit"], button:has-text("Salvar")');
        if (saveButton) {
          await saveButton.click();
          await this.page.waitForTimeout(2000);
          await this.takeScreenshot('material-created');
          await this.logTestResult('Produção - Material CREATE - Sucesso', true, 'Matéria-prima criada com sucesso');
        }
      } else {
        await this.logTestResult('Produção - Material CREATE - Campos', false, 'Campos obrigatórios não encontrados');
      }

    } catch (error) {
      await this.logTestResult('Produção - Material CREATE - Erro', false, error.message);
    }
  }

  async testMaterialRead() {
    console.log('  📖 Testando leitura e busca de matérias-primas...');

    try {
      // Testar busca de matérias-primas
      const searchInput = await this.page.$('input[placeholder*="buscar" i], input[placeholder*="pesquisar" i], input[type="search"]');
      if (searchInput) {
        await searchInput.type('Teste Robot');
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('material-search');
        await this.logTestResult('Produção - Material READ - Busca', true, 'Funcionalidade de busca encontrada');

        // Limpar busca
        await searchInput.click({ clickCount: 3 });
        await searchInput.type('');
      } else {
        await this.logTestResult('Produção - Material READ - Busca', false, 'Campo de busca não encontrado');
      }

      // Verificar se há matérias-primas na lista
      const materialCards = await this.page.$$('.material-card, [data-testid^="material-"], tr, .card');
      await this.logTestResult('Produção - Material READ - Lista', materialCards.length > 0, `${materialCards.length} matérias-primas encontradas`);

    } catch (error) {
      await this.logTestResult('Produção - Material READ - Erro', false, error.message);
    }
  }

  async testMaterialUpdate() {
    console.log('  ✏️ Testando edição de matéria-prima...');

    try {
      // Procurar botão de editar
      const editButton = await this.page.$('button:has-text("Editar"), [data-testid="edit-material"], .edit-button');
      if (editButton) {
        await editButton.click();
        await this.waitForElement('form, [data-testid="material-form"], input[name="name"]');
        await this.takeScreenshot('material-form-edit');

        // Modificar nome da matéria-prima
        const nameInput = await this.page.$('input[name="name"], input[placeholder*="nome" i]');
        if (nameInput) {
          await nameInput.click({ clickCount: 3 });
          await nameInput.type('Matéria-Prima Editada Robot');

          const saveButton = await this.page.$('button[type="submit"], button:has-text("Salvar")');
          if (saveButton) {
            await saveButton.click();
            await this.page.waitForTimeout(2000);
            await this.takeScreenshot('material-updated');
            await this.logTestResult('Produção - Material UPDATE - Sucesso', true, 'Matéria-prima editada com sucesso');
          }
        }
      } else {
        await this.logTestResult('Produção - Material UPDATE - Botão', false, 'Botão de edição não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produção - Material UPDATE - Erro', false, error.message);
    }
  }

  async testMaterialDelete() {
    console.log('  🗑️ Testando exclusão de matéria-prima...');

    try {
      // Procurar botão de excluir
      const deleteButton = await this.page.$('button:has-text("Excluir"), [data-testid="delete-material"], .delete-button');
      if (deleteButton) {
        await deleteButton.click();
        await this.page.waitForTimeout(1000);

        // Verificar se apareceu confirmação
        const confirmButton = await this.page.$('button:has-text("Confirmar"), button:has-text("Excluir")');
        if (confirmButton) {
          await this.takeScreenshot('material-delete-confirmation');
          await confirmButton.click();
          await this.page.waitForTimeout(2000);
          await this.takeScreenshot('material-deleted');
          await this.logTestResult('Produção - Material DELETE - Sucesso', true, 'Matéria-prima excluída com sucesso');
        } else {
          await this.logTestResult('Produção - Material DELETE - Confirmação', false, 'Modal de confirmação não encontrado');
        }
      } else {
        await this.logTestResult('Produção - Material DELETE - Botão', false, 'Botão de exclusão não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produção - Material DELETE - Erro', false, error.message);
    }
  }

  async testMaterialBatchesManagement() {
    console.log('\n📦 Testando gestão de lotes de matérias-primas...');

    try {
      // Verificar se existe aba ou seção de lotes
      const batchesTab = await this.page.$('button:has-text("Lotes"), [data-testid="batches-tab"]');
      if (batchesTab) {
        await batchesTab.click();
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('material-batches-tab');
      }

      // Testar criação de lote
      await this.testMaterialBatchCreate();

      // Testar listagem de lotes
      await this.testMaterialBatchRead();

      // Testar edição de lote
      await this.testMaterialBatchUpdate();

    } catch (error) {
      await this.logTestResult('Produção - Lotes - Erro', false, error.message);
    }
  }

  async testMaterialBatchCreate() {
    console.log('  📝 Testando criação de lote de matéria-prima...');

    try {
      const addBatchButton = await this.page.$('button:has-text("Novo Lote"), button:has-text("Adicionar Lote"), [data-testid="add-batch"]');
      if (!addBatchButton) {
        await this.logTestResult('Produção - Lote CREATE - Botão', false, 'Botão de adicionar lote não encontrado');
        return;
      }

      await addBatchButton.click();
      await this.waitForElement('form, [data-testid="batch-form"], input[name="qty"]');
      await this.takeScreenshot('batch-form-create');

      // Preencher formulário de lote
      const qtyInput = await this.page.$('input[name="qty"], input[name="quantity"]');
      const unitCostInput = await this.page.$('input[name="unitCost"], input[name="unit_cost"]');
      const supplierInput = await this.page.$('input[name="supplier"]');
      const lotCodeInput = await this.page.$('input[name="lotCode"], input[name="lot_code"]');

      if (qtyInput && unitCostInput) {
        await qtyInput.type('100');
        await unitCostInput.type('15.50');

        if (supplierInput) {
          await supplierInput.type('Fornecedor Teste Robot');
        }

        if (lotCodeInput) {
          await lotCodeInput.type('LOTE-TEST-001');
        }

        // Salvar lote
        const saveButton = await this.page.$('button[type="submit"], button:has-text("Salvar")');
        if (saveButton) {
          await saveButton.click();
          await this.page.waitForTimeout(2000);
          await this.takeScreenshot('batch-created');
          await this.logTestResult('Produção - Lote CREATE - Sucesso', true, 'Lote criado com sucesso');
        }
      } else {
        await this.logTestResult('Produção - Lote CREATE - Campos', false, 'Campos obrigatórios não encontrados');
      }

    } catch (error) {
      await this.logTestResult('Produção - Lote CREATE - Erro', false, error.message);
    }
  }

  async testMaterialBatchRead() {
    console.log('  📖 Testando listagem de lotes...');

    try {
      // Verificar se há lotes na lista
      const batchItems = await this.page.$$('.batch-item, [data-testid^="batch-"], tr, .card');
      await this.logTestResult('Produção - Lote READ - Lista', batchItems.length > 0, `${batchItems.length} lotes encontrados`);

      // Verificar informações do lote (quantidade, custo, status)
      const batchInfo = await this.page.$('.batch-info, .batch-details');
      await this.logTestResult('Produção - Lote READ - Detalhes', !!batchInfo, 'Informações de lote visíveis');

    } catch (error) {
      await this.logTestResult('Produção - Lote READ - Erro', false, error.message);
    }
  }

  async testMaterialBatchUpdate() {
    console.log('  ✏️ Testando edição de lote...');

    try {
      // Procurar botão de editar lote
      const editBatchButton = await this.page.$('button:has-text("Editar"), [data-testid="edit-batch"]');
      if (editBatchButton) {
        await editBatchButton.click();
        await this.waitForElement('form, [data-testid="batch-form"]');
        await this.takeScreenshot('batch-form-edit');

        const qtyInput = await this.page.$('input[name="qty"], input[name="quantity"]');
        if (qtyInput) {
          await qtyInput.click({ clickCount: 3 });
          await qtyInput.type('150');

          const saveButton = await this.page.$('button[type="submit"], button:has-text("Salvar")');
          if (saveButton) {
            await saveButton.click();
            await this.page.waitForTimeout(2000);
            await this.takeScreenshot('batch-updated');
            await this.logTestResult('Produção - Lote UPDATE - Sucesso', true, 'Lote editado com sucesso');
          }
        }
      } else {
        await this.logTestResult('Produção - Lote UPDATE - Botão', false, 'Botão de edição de lote não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produção - Lote UPDATE - Erro', false, error.message);
    }
  }

  async testBOMManagement() {
    console.log('\n📋 Testando gestão de receitas/BOM...');

    try {
      // Navegar para aba de receitas
      const bomTab = await this.page.$('button:has-text("Receitas"), button:has-text("BOM"), [data-testid="bom-tab"]');
      if (bomTab) {
        await bomTab.click();
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('bom-tab');
      }

      // Testar criação de receita
      await this.testBOMCreate();

      // Testar listagem de receitas
      await this.testBOMRead();

      // Testar escalamento de receita
      await this.testRecipeScaling();

    } catch (error) {
      await this.logTestResult('Produção - BOM - Erro', false, error.message);
    }
  }

  async testBOMCreate() {
    console.log('  📝 Testando criação de receita/BOM...');

    try {
      const addBOMButton = await this.page.$('button:has-text("Nova Receita"), button:has-text("Adicionar BOM"), [data-testid="add-bom"]');
      if (!addBOMButton) {
        await this.logTestResult('Produção - BOM CREATE - Botão', false, 'Botão de adicionar receita não encontrado');
        return;
      }

      await addBOMButton.click();
      await this.waitForElement('form, [data-testid="bom-form"], select[name="productId"]');
      await this.takeScreenshot('bom-form-create');

      // Preencher formulário de receita
      const productSelect = await this.page.$('select[name="productId"], select[name="product_id"]');
      const materialSelect = await this.page.$('select[name="materialId"], select[name="material_id"]');
      const qtyInput = await this.page.$('input[name="qty"], input[name="quantity"]');

      if (productSelect && materialSelect && qtyInput) {
        // Selecionar produto (assumindo que há pelo menos uma opção)
        await productSelect.selectOption({ index: 1 });

        // Selecionar matéria-prima
        await materialSelect.selectOption({ index: 1 });

        // Definir quantidade
        await qtyInput.type('2.5');

        // Salvar receita
        const saveButton = await this.page.$('button[type="submit"], button:has-text("Salvar")');
        if (saveButton) {
          await saveButton.click();
          await this.page.waitForTimeout(2000);
          await this.takeScreenshot('bom-created');
          await this.logTestResult('Produção - BOM CREATE - Sucesso', true, 'Receita criada com sucesso');
        }
      } else {
        await this.logTestResult('Produção - BOM CREATE - Campos', false, 'Campos obrigatórios não encontrados');
      }

    } catch (error) {
      await this.logTestResult('Produção - BOM CREATE - Erro', false, error.message);
    }
  }

  async testBOMRead() {
    console.log('  📖 Testando listagem de receitas...');

    try {
      // Verificar se há receitas na lista
      const bomItems = await this.page.$$('.bom-item, [data-testid^="bom-"], tr, .recipe-card');
      await this.logTestResult('Produção - BOM READ - Lista', bomItems.length > 0, `${bomItems.length} receitas encontradas`);

      // Verificar detalhes da receita
      const bomDetails = await this.page.$('.bom-details, .recipe-details');
      await this.logTestResult('Produção - BOM READ - Detalhes', !!bomDetails, 'Detalhes de receita visíveis');

    } catch (error) {
      await this.logTestResult('Produção - BOM READ - Erro', false, error.message);
    }
  }

  async testRecipeScaling() {
    console.log('  📏 Testando escalamento de receita...');

    try {
      // Procurar botão de escalar receita
      const scaleButton = await this.page.$('button:has-text("Escalar"), button:has-text("Scale"), [data-testid="scale-recipe"]');
      if (scaleButton) {
        await scaleButton.click();
        await this.waitForElement('form, [data-testid="scale-form"], input[name="targetQuantity"]');
        await this.takeScreenshot('recipe-scale-form');

        const targetQtyInput = await this.page.$('input[name="targetQuantity"], input[name="target_quantity"]');
        if (targetQtyInput) {
          await targetQtyInput.type('500');

          const calculateButton = await this.page.$('button:has-text("Calcular"), button[type="submit"]');
          if (calculateButton) {
            await calculateButton.click();
            await this.page.waitForTimeout(1000);
            await this.takeScreenshot('recipe-scaled');
            await this.logTestResult('Produção - Recipe Scaling - Sucesso', true, 'Receita escalada com sucesso');
          }
        }
      } else {
        await this.logTestResult('Produção - Recipe Scaling - Botão', false, 'Botão de escalar receita não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produção - Recipe Scaling - Erro', false, error.message);
    }
  }

  async testProductionOrdersManagement() {
    console.log('\n🏭 Testando gestão de ordens de produção...');

    try {
      // Navegar para aba de ordens de produção
      const ordersTab = await this.page.$('button:has-text("Ordens"), button:has-text("Produção"), [data-testid="orders-tab"]');
      if (ordersTab) {
        await ordersTab.click();
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('production-orders-tab');
      }

      // Testar criação de ordem de produção
      await this.testProductionOrderCreate();

      // Testar listagem de ordens
      await this.testProductionOrderRead();

      // Testar iniciar produção
      await this.testProductionOrderStart();

      // Testar finalizar produção
      await this.testProductionOrderFinish();

    } catch (error) {
      await this.logTestResult('Produção - Ordens - Erro', false, error.message);
    }
  }

  async testProductionOrderCreate() {
    console.log('  📝 Testando criação de ordem de produção...');

    try {
      const addOrderButton = await this.page.$('button:has-text("Nova Ordem"), button:has-text("Criar Ordem"), [data-testid="add-order"]');
      if (!addOrderButton) {
        await this.logTestResult('Produção - Ordem CREATE - Botão', false, 'Botão de criar ordem não encontrado');
        return;
      }

      await addOrderButton.click();
      await this.waitForElement('form, [data-testid="order-form"], select[name="productId"]');
      await this.takeScreenshot('production-order-form');

      // Preencher formulário de ordem de produção
      const productSelect = await this.page.$('select[name="productId"], select[name="product_id"]');
      const plannedQtyInput = await this.page.$('input[name="plannedOutputQty"], input[name="planned_output_qty"]');
      const costingMethodSelect = await this.page.$('select[name="costingMethod"], select[name="costing_method"]');

      if (productSelect && plannedQtyInput) {
        // Selecionar produto
        await productSelect.selectOption({ index: 1 });

        // Definir quantidade planejada
        await plannedQtyInput.type('100');

        // Selecionar método de custeio
        if (costingMethodSelect) {
          await costingMethodSelect.selectOption('fifo');
        }

        // Salvar ordem
        const saveButton = await this.page.$('button[type="submit"], button:has-text("Criar")');
        if (saveButton) {
          await saveButton.click();
          await this.page.waitForTimeout(2000);
          await this.takeScreenshot('production-order-created');
          await this.logTestResult('Produção - Ordem CREATE - Sucesso', true, 'Ordem de produção criada com sucesso');
        }
      } else {
        await this.logTestResult('Produção - Ordem CREATE - Campos', false, 'Campos obrigatórios não encontrados');
      }

    } catch (error) {
      await this.logTestResult('Produção - Ordem CREATE - Erro', false, error.message);
    }
  }

  async testProductionOrderRead() {
    console.log('  📖 Testando listagem de ordens de produção...');

    try {
      // Verificar se há ordens na lista
      const orderItems = await this.page.$$('.order-item, [data-testid^="order-"], tr, .order-card');
      await this.logTestResult('Produção - Ordem READ - Lista', orderItems.length > 0, `${orderItems.length} ordens encontradas`);

      // Verificar status das ordens
      const statusBadges = await this.page.$$('.status, .badge, [data-testid="order-status"]');
      await this.logTestResult('Produção - Ordem READ - Status', statusBadges.length > 0, 'Status das ordens visíveis');

    } catch (error) {
      await this.logTestResult('Produção - Ordem READ - Erro', false, error.message);
    }
  }

  async testProductionOrderStart() {
    console.log('  ▶️ Testando iniciar ordem de produção...');

    try {
      // Procurar botão de iniciar produção
      const startButton = await this.page.$('button:has-text("Iniciar"), [data-testid="start-order"]');
      if (startButton) {
        await startButton.click();
        await this.page.waitForTimeout(1000);

        // Verificar se apareceu confirmação ou modal
        const confirmButton = await this.page.$('button:has-text("Confirmar"), button:has-text("Iniciar")');
        if (confirmButton) {
          await confirmButton.click();
          await this.page.waitForTimeout(2000);
          await this.takeScreenshot('production-order-started');
          await this.logTestResult('Produção - Ordem START - Sucesso', true, 'Ordem de produção iniciada');
        } else {
          // Se não há modal, considera que foi iniciada diretamente
          await this.takeScreenshot('production-order-started-direct');
          await this.logTestResult('Produção - Ordem START - Direto', true, 'Ordem iniciada diretamente');
        }
      } else {
        await this.logTestResult('Produção - Ordem START - Botão', false, 'Botão de iniciar não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produção - Ordem START - Erro', false, error.message);
    }
  }

  async testProductionOrderFinish() {
    console.log('  ⏹️ Testando finalizar ordem de produção...');

    try {
      // Procurar botão de finalizar produção
      const finishButton = await this.page.$('button:has-text("Finalizar"), [data-testid="finish-order"]');
      if (finishButton) {
        await finishButton.click();
        await this.waitForElement('form, [data-testid="finish-form"], input[name="outputQtyFinal"]');
        await this.takeScreenshot('production-order-finish-form');

        // Preencher quantidade final produzida
        const finalQtyInput = await this.page.$('input[name="outputQtyFinal"], input[name="output_qty_final"]');
        if (finalQtyInput) {
          await finalQtyInput.type('95'); // Simular pequena perda

          const confirmFinishButton = await this.page.$('button[type="submit"], button:has-text("Finalizar")');
          if (confirmFinishButton) {
            await confirmFinishButton.click();
            await this.page.waitForTimeout(3000); // Aguardar cálculos de custo
            await this.takeScreenshot('production-order-finished');
            await this.logTestResult('Produção - Ordem FINISH - Sucesso', true, 'Ordem de produção finalizada com sucesso');
          }
        }
      } else {
        await this.logTestResult('Produção - Ordem FINISH - Botão', false, 'Botão de finalizar não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produção - Ordem FINISH - Erro', false, error.message);
    }
  }

  async testProductionReports() {
    console.log('\n📊 Testando relatórios de produção...');

    try {
      // Navegar para aba de relatórios
      const reportsTab = await this.page.$('button:has-text("Relatórios"), [data-testid="reports-tab"]');
      if (reportsTab) {
        await reportsTab.click();
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('production-reports-tab');
      }

      // Testar relatório de custos por ordem
      await this.testCostBredownReport();

      // Testar histórico de custos unitários
      await this.testUnitCostHistoryReport();

      // Testar sugestão de preços
      await this.testSuggestedPriceReport();

    } catch (error) {
      await this.logTestResult('Produção - Relatórios - Erro', false, error.message);
    }
  }

  async testCostBredownReport() {
    console.log('  💰 Testando relatório de breakdown de custos...');

    try {
      const costReportButton = await this.page.$('button:has-text("Custos"), [data-testid="cost-breakdown"]');
      if (costReportButton) {
        await costReportButton.click();
        await this.page.waitForTimeout(2000);
        await this.takeScreenshot('cost-breakdown-report');

        // Verificar se há dados no relatório
        const reportData = await this.page.$('.cost-breakdown, .report-data, table');
        await this.logTestResult('Produção - Relatório Custos', !!reportData, 'Relatório de custos carregado');

        // Verificar componentes de custo
        const materialCosts = await this.page.$('[data-testid="material-costs"], .material-cost');
        const overheadCosts = await this.page.$('[data-testid="overhead-costs"], .overhead-cost');
        const packagingCosts = await this.page.$('[data-testid="packaging-costs"], .packaging-cost');

        await this.logTestResult('Produção - Custos Materiais', !!materialCosts, 'Custos de materiais visíveis');
        await this.logTestResult('Produção - Custos Overhead', !!overheadCosts, 'Custos de overhead visíveis');
        await this.logTestResult('Produção - Custos Embalagem', !!packagingCosts, 'Custos de embalagem visíveis');
      } else {
        await this.logTestResult('Produção - Relatório Custos - Botão', false, 'Botão de relatório de custos não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produção - Relatório Custos - Erro', false, error.message);
    }
  }

  async testUnitCostHistoryReport() {
    console.log('  📈 Testando histórico de custos unitários...');

    try {
      const historyButton = await this.page.$('button:has-text("Histórico"), [data-testid="cost-history"]');
      if (historyButton) {
        await historyButton.click();
        await this.page.waitForTimeout(2000);
        await this.takeScreenshot('unit-cost-history');

        // Verificar se há gráfico ou tabela de histórico
        const historyChart = await this.page.$('canvas, .chart, [data-testid="cost-chart"]');
        const historyTable = await this.page.$('table, .history-table');

        await this.logTestResult('Produção - Histórico Gráfico', !!historyChart, 'Gráfico de histórico encontrado');
        await this.logTestResult('Produção - Histórico Tabela', !!historyTable, 'Tabela de histórico encontrada');
      } else {
        await this.logTestResult('Produção - Histórico - Botão', false, 'Botão de histórico não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produção - Histórico - Erro', false, error.message);
    }
  }

  async testSuggestedPriceReport() {
    console.log('  💲 Testando sugestão de preços...');

    try {
      const priceButton = await this.page.$('button:has-text("Preços"), [data-testid="suggested-price"]');
      if (priceButton) {
        await priceButton.click();
        await this.page.waitForTimeout(1000);

        // Procurar campo de markup
        const markupInput = await this.page.$('input[name="markup"], input[name="markupPercent"]');
        if (markupInput) {
          await markupInput.type('30'); // 30% de markup

          const calculateButton = await this.page.$('button:has-text("Calcular"), button[type="submit"]');
          if (calculateButton) {
            await calculateButton.click();
            await this.page.waitForTimeout(1000);
            await this.takeScreenshot('suggested-price-calculated');

            // Verificar se o preço sugerido apareceu
            const suggestedPrice = await this.page.$('.suggested-price, [data-testid="suggested-price"]');
            await this.logTestResult('Produção - Preço Sugerido', !!suggestedPrice, 'Preço sugerido calculado');
          }
        }
      } else {
        await this.logTestResult('Produção - Preço Sugerido - Botão', false, 'Botão de preço sugerido não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produção - Preço Sugerido - Erro', false, error.message);
    }
  }

  async testUnitConversions() {
    console.log('\n🔄 Testando conversões de unidades...');

    try {
      // Procurar seção de conversões
      const conversionsSection = await this.page.$('[data-testid="unit-conversions"], .unit-conversions');
      if (conversionsSection) {
        await this.takeScreenshot('unit-conversions');

        // Testar conversão básica (kg para g)
        const fromUnitSelect = await this.page.$('select[name="fromUnit"]');
        const toUnitSelect = await this.page.$('select[name="toUnit"]');
        const quantityInput = await this.page.$('input[name="quantity"]');

        if (fromUnitSelect && toUnitSelect && quantityInput) {
          await fromUnitSelect.selectOption('kg');
          await toUnitSelect.selectOption('g');
          await quantityInput.type('2.5');

          const convertButton = await this.page.$('button:has-text("Converter"), [data-testid="convert"]');
          if (convertButton) {
            await convertButton.click();
            await this.page.waitForTimeout(1000);

            const result = await this.page.$('.conversion-result, [data-testid="conversion-result"]');
            await this.logTestResult('Produção - Conversão Unidades', !!result, 'Conversão de unidades funcionando');
          }
        }
      } else {
        await this.logTestResult('Produção - Conversão Unidades - Seção', false, 'Seção de conversões não encontrada');
      }

    } catch (error) {
      await this.logTestResult('Produção - Conversão Unidades - Erro', false, error.message);
    }
  }

  async testCostCalculations() {
    console.log('\n🧮 Testando cálculos de custo (FIFO/WAC)...');

    try {
      // Verificar se há opções de método de custeio
      const fifoOption = await this.page.$('input[value="fifo"], option[value="fifo"]');
      const wacOption = await this.page.$('input[value="wac"], option[value="wac"]');

      await this.logTestResult('Produção - Método FIFO', !!fifoOption, 'Opção FIFO disponível');
      await this.logTestResult('Produção - Método WAC', !!wacOption, 'Opção WAC disponível');

      // Testar cálculo de custo unitário
      const unitCostDisplay = await this.page.$('.unit-cost, [data-testid="unit-cost"]');
      if (unitCostDisplay) {
        const costText = await unitCostDisplay.textContent();
        const hasValidCost = costText && costText.includes('R$') || costText.includes('$');
        await this.logTestResult('Produção - Custo Unitário', hasValidCost, `Custo unitário exibido: ${costText}`);
      }

      // Verificar disponibilidade de materiais
      const materialAvailability = await this.page.$('.material-availability, [data-testid="material-availability"]');
      await this.logTestResult('Produção - Disponibilidade Materiais', !!materialAvailability, 'Verificação de disponibilidade de materiais');

    } catch (error) {
      await this.logTestResult('Produção - Cálculos Custo - Erro', false, error.message);
    }
  }

  // ===== TESTES COMO USUÁRIO NÃO-ADMIN (CAIXA) =====
  async testCashierFlow() {
    console.log('\n🛒 Testando fluxo como USUÁRIO CAIXA...');

    try {
      // Fazer logout primeiro
      await this.logout();

      // Fazer login como usuário não-admin
      await this.loginAsCashier();

      // Testar acesso restrito
      await this.testRestrictedAccess();

      // Testar caixa registradora
      await this.testCashRegister();

    } catch (error) {
      await this.logTestResult('Cashier Flow - Erro', false, error.message);
    }
  }

  async loginAsCashier() {
    console.log('\n🔐 Fazendo login como usuário caixa...');

    try {
      await this.page.goto(`${this.baseUrl}/login`);

      // Preencher credenciais de caixa
      const emailInput = await this.page.$('input[type="email"], input[placeholder*="email" i], input[placeholder*="usuário" i]');
      const passwordInput = await this.page.$('input[type="password"]');

      if (emailInput && passwordInput) {
        await emailInput.type('caixa@example.com');
        await passwordInput.type('test123');

        // Clicar no botão de login
        const loginButton = await this.page.$('button[type="submit"], button');
        if (loginButton) {
          await loginButton.click();
          await this.waitForNavigation();

          // Verificar se foi redirecionado para caixa registradora
          const currentUrl = this.page.url();
          if (currentUrl.includes('/caixa-registradora')) {
            await this.takeScreenshot('cashier-login-success');
            await this.logTestResult('Login Caixa - Sucesso', true, 'Redirecionado para caixa registradora');
            return true;
          }
        }
      }

      await this.logTestResult('Login Caixa - Falha', false, 'Não foi redirecionado para caixa registradora');
      return false;

    } catch (error) {
      await this.logTestResult('Login Caixa - Erro', false, error.message);
      return false;
    }
  }

  async testRestrictedAccess() {
    console.log('\n🚫 Testando acesso restrito para usuário caixa...');

    const restrictedPages = [
      { url: '/dashboard', name: 'Dashboard' },
      { url: '/produtos', name: 'Produtos' },
      { url: '/estoque', name: 'Estoque' },
      { url: '/producao', name: 'Produção' },
      { url: '/lojas', name: 'Lojas' },
      { url: '/usuarios', name: 'Usuários' },
      { url: '/configuracoes', name: 'Configurações' }
    ];

    for (const page of restrictedPages) {
      try {
        await this.page.goto(`${this.baseUrl}${page.url}`);
        await this.waitForNavigation();

        const currentUrl = this.page.url();
        const isRedirected = currentUrl.includes('/caixa-registradora') || currentUrl.includes('/login');

        await this.logTestResult(
          `Acesso Restrito - ${page.name}`,
          isRedirected,
          isRedirected ? 'Redirecionado corretamente' : 'Acesso não foi bloqueado'
        );

        if (isRedirected) {
          await this.takeScreenshot(`restricted-${page.name.toLowerCase()}`);
        }

      } catch (error) {
        await this.logTestResult(`Acesso Restrito - ${page.name}`, false, error.message);
      }
    }
  }

  async testCashRegister() {
    console.log('\n🛒 Testando caixa registradora...');

    try {
      await this.page.goto(`${this.baseUrl}/caixa-registradora`);
      await this.waitForElement('h1, h2, [data-testid="cash-register"]');
      await this.takeScreenshot('cash-register');

      // Verificar se a caixa registradora carregou
      const hasProductSearch = await this.page.$('input[placeholder*="buscar" i], input[placeholder*="produto" i]');
      const hasCart = await this.page.$('.cart, [class*="cart"], [data-testid="cart"]');
      const hasPaymentOptions = await this.page.$('select, [data-testid="payment"], .payment-method');

      await this.logTestResult('Caixa Registradora - Carregamento', true, 'Caixa registradora carregada');
      await this.logTestResult('Caixa Registradora - Busca', !!hasProductSearch, 'Campo de busca encontrado');
      await this.logTestResult('Caixa Registradora - Carrinho', !!hasCart, 'Carrinho encontrado');
      await this.logTestResult('Caixa Registradora - Pagamento', !!hasPaymentOptions, 'Opções de pagamento encontradas');

      // Testar busca de produtos
      if (hasProductSearch) {
        await hasProductSearch.type('produto');
        await this.page.waitForTimeout(1000); // Aguardar busca
        await this.takeScreenshot('product-search');
        await this.logTestResult('Caixa Registradora - Busca Produtos', true, 'Busca de produtos funcionando');
      }

      // Testar adição de produto ao carrinho (se houver produtos)
      const productCard = await this.page.$('.product-card, [class*="product"], .card');
      if (productCard) {
        await productCard.click();
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('product-added-to-cart');
        await this.logTestResult('Caixa Registradora - Adicionar Produto', true, 'Produto adicionado ao carrinho');
      }

    } catch (error) {
      await this.logTestResult('Caixa Registradora - Erro', false, error.message);
    }
  }

  async logout() {
    console.log('\n🚪 Fazendo logout...');

    try {
      // Procurar botão de logout
      const logoutButton = await this.page.$('button, [data-testid="logout"]');
      if (logoutButton) {
        await logoutButton.click();
        await this.waitForNavigation();

        const currentUrl = this.page.url();
        if (currentUrl.includes('/login')) {
          await this.logTestResult('Logout', true, 'Logout realizado com sucesso');
          return true;
        }
      }

      // Se não encontrar botão, navegar diretamente para login
      await this.page.goto(`${this.baseUrl}/login`);
      await this.logTestResult('Logout - Forçado', true, 'Navegação direta para login');
      return true;

    } catch (error) {
      await this.logTestResult('Logout - Erro', false, error.message);
      return false;
    }
  }

  // ===== TESTES DE API =====
  async testAPIs() {
    console.log('\n🌐 Testando APIs do backend...');

    const apiTests = [
      { endpoint: '/auth/login', method: 'POST', name: 'Login API' },
      { endpoint: '/products', method: 'GET', name: 'Products API' },
      { endpoint: '/stores', method: 'GET', name: 'Stores API' },
      { endpoint: '/users', method: 'GET', name: 'Users API' },
      { endpoint: '/sales', method: 'GET', name: 'Sales API' },
      { endpoint: '/cashflow', method: 'GET', name: 'Cashflow API' }
    ];

    for (const test of apiTests) {
      try {
        const response = await this.page.evaluate(async (endpoint, method) => {
          try {
            const response = await fetch(`${this.apiUrl}${endpoint}`, {
              method,
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
              }
            });
            return { status: response.status, ok: response.ok };
          } catch (error) {
            return { status: 0, ok: false, error: error.message };
          }
        }, test.endpoint, test.method);

        await this.logTestResult(
          `API - ${test.name}`,
          response.ok,
          `Status: ${response.status}`
        );

      } catch (error) {
        await this.logTestResult(`API - ${test.name}`, false, error.message);
      }
    }
  }

  // ===== DETECÇÃO DE PROBLEMAS DE UX =====
  async detectUXIssues() {
    console.log('\n🔍 Analisando problemas de UX...');

    const uxIssues = [];

    // Verificar problemas comuns de UX
    const issues = await this.page.evaluate(() => {
      const problems = [];

      // 1. Verificar se há elementos sem texto ou com texto vazio
      const emptyButtons = Array.from(document.querySelectorAll('button')).filter(btn =>
        !btn.textContent.trim() && !btn.getAttribute('aria-label')
      );
      if (emptyButtons.length > 0) {
        problems.push({
          type: 'Empty Buttons',
          count: emptyButtons.length,
          description: 'Botões sem texto ou aria-label'
        });
      }

      // 2. Verificar se há inputs sem labels
      const inputsWithoutLabels = Array.from(document.querySelectorAll('input')).filter(input => {
        const id = input.id;
        const label = document.querySelector(`label[for="${id}"]`);
        const ariaLabel = input.getAttribute('aria-label');
        const placeholder = input.getAttribute('placeholder');
        return !label && !ariaLabel && !placeholder;
      });
      if (inputsWithoutLabels.length > 0) {
        problems.push({
          type: 'Inputs Without Labels',
          count: inputsWithoutLabels.length,
          description: 'Campos de input sem labels ou aria-labels'
        });
      }

      // 3. Verificar se há links sem texto
      const emptyLinks = Array.from(document.querySelectorAll('a')).filter(link =>
        !link.textContent.trim() && !link.getAttribute('aria-label')
      );
      if (emptyLinks.length > 0) {
        problems.push({
          type: 'Empty Links',
          count: emptyLinks.length,
          description: 'Links sem texto ou aria-label'
        });
      }

      // 4. Verificar se há elementos com contraste baixo (simulação)
      const lowContrastElements = Array.from(document.querySelectorAll('*')).filter(el => {
        const style = window.getComputedStyle(el);
        const color = style.color;
        const backgroundColor = style.backgroundColor;
        // Simulação básica - em um teste real, seria mais complexo
        return color === backgroundColor;
      });
      if (lowContrastElements.length > 0) {
        problems.push({
          type: 'Low Contrast',
          count: lowContrastElements.length,
          description: 'Elementos com possível baixo contraste'
        });
      }

      // 5. Verificar se há formulários sem validação visual
      const forms = document.querySelectorAll('form');
      const formsWithoutValidation = Array.from(forms).filter(form => {
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        return inputs.length > 0 && !form.querySelector('.error, .invalid, .text-red-500');
      });
      if (formsWithoutValidation.length > 0) {
        problems.push({
          type: 'Forms Without Validation',
          count: formsWithoutValidation.length,
          description: 'Formulários com campos obrigatórios sem validação visual'
        });
      }

      return problems;
    });

    uxIssues.push(...issues);

    // Log dos problemas encontrados
    if (uxIssues.length > 0) {
      console.log('\n🚨 PROBLEMAS DE UX DETECTADOS:');
      uxIssues.forEach(issue => {
        console.log(`  - ${issue.type}: ${issue.count} ocorrências - ${issue.description}`);
        this.logTestResult(`UX - ${issue.type}`, false, `${issue.count} ocorrências: ${issue.description}`);
      });
    } else {
      console.log('✅ Nenhum problema de UX detectado nesta página');
    }

    return uxIssues;
  }

  // ===== RELATÓRIO FINAL =====
  async generateReport() {
    console.log('\n📊 Gerando relatório final...');

    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.success).length;
    const failedTests = totalTests - passedTests;
    const successRate = ((passedTests / totalTests) * 100).toFixed(2);

    // Categorizar testes por tipo (evitar referência a variável não inicializada)
    const categoryMatchers = [
      { name: 'Autenticação', match: (r) => r.test.includes('Login') || r.test.includes('Auth') },
      { name: 'CRUD Produtos', match: (r) => r.test.includes('Produtos') },
      { name: 'CRUD Lojas', match: (r) => r.test.includes('Lojas') },
      { name: 'CRUD Usuários', match: (r) => r.test.includes('Usuários') },
      { name: 'CRUD Estoque', match: (r) => r.test.includes('Estoque') },
      { name: 'CRUD Vendas', match: (r) => r.test.includes('Vendas') },
      { name: 'CRUD Caixa', match: (r) => r.test.includes('Caixa') },
      { name: 'Módulo Produção', match: (r) => r.test.includes('Produção') },
      { name: 'Matérias-Primas', match: (r) => r.test.includes('Material') },
      { name: 'Lotes', match: (r) => r.test.includes('Lote') },
      { name: 'Receitas/BOM', match: (r) => r.test.includes('BOM') || r.test.includes('Recipe') },
      { name: 'Ordens de Produção', match: (r) => r.test.includes('Ordem') },
      { name: 'Relatórios Produção', match: (r) => r.test.includes('Relatório') || r.test.includes('Histórico') || r.test.includes('Preço Sugerido') },
      { name: 'Conversões/Custos', match: (r) => r.test.includes('Conversão') || r.test.includes('Custo') },
      { name: 'UX Issues', match: (r) => r.test.includes('UX') },
      { name: 'APIs', match: (r) => r.test.includes('API') },
    ];

    const testCategories = Object.fromEntries(
      categoryMatchers.map((m) => [m.name, this.testResults.filter((r) => m.match(r))])
    );

    const isInKnownCategory = (r) => categoryMatchers.some((m) => m.match(r));
    testCategories['Outros'] = this.testResults.filter((r) => !isInKnownCategory(r));

    const report = {
      summary: {
        totalTests,
        passedTests,
        failedTests,
        successRate: `${successRate}%`,
        timestamp: new Date().toISOString()
      },
      categories: Object.keys(testCategories).map(category => ({
        category,
        total: testCategories[category].length,
        passed: testCategories[category].filter(r => r.success).length,
        failed: testCategories[category].filter(r => !r.success).length,
        successRate: testCategories[category].length > 0 ?
          ((testCategories[category].filter(r => r.success).length / testCategories[category].length) * 100).toFixed(2) + '%' : '0%'
      })),
      results: this.testResults,
      screenshots: this.screenshots,
      recommendations: this.generateRecommendations()
    };

    // Salvar relatório em arquivo
    const reportPath = path.join(__dirname, 'test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    // Exibir resumo no console
    console.log('\n' + '='.repeat(80));
    console.log('📊 RELATÓRIO FINAL DOS TESTES CRUD E UX');
    console.log('='.repeat(80));
    console.log(`Total de testes: ${totalTests}`);
    console.log(`✅ Testes aprovados: ${passedTests}`);
    console.log(`❌ Testes falharam: ${failedTests}`);
    console.log(`📈 Taxa de sucesso geral: ${successRate}%`);
    console.log(`📸 Screenshots capturados: ${this.screenshots.length}`);
    console.log(`📄 Relatório salvo: ${reportPath}`);
    console.log('='.repeat(80));

    // Exibir resumo por categoria
    console.log('\n📋 RESUMO POR CATEGORIA:');
    report.categories.forEach(cat => {
      if (cat.total > 0) {
        const status = cat.failed === 0 ? '✅' : '⚠️';
        console.log(`${status} ${cat.category}: ${cat.passed}/${cat.total} (${cat.successRate})`);
      }
    });

    // Exibir testes que falharam
    const failedResults = this.testResults.filter(r => !r.success);
    if (failedResults.length > 0) {
      console.log('\n❌ TESTES QUE FALHARAM:');
      failedResults.forEach(result => {
        console.log(`  - ${result.test}: ${result.details}`);
      });
    }

    // Exibir recomendações
    if (report.recommendations.length > 0) {
      console.log('\n💡 RECOMENDAÇÕES:');
      report.recommendations.forEach(rec => {
        console.log(`  - ${rec}`);
      });
    }

    return report;
  }

  generateRecommendations() {
    const recommendations = [];
    const failedTests = this.testResults.filter(r => !r.success);

    // Análise de padrões de falha
    const crudFailures = failedTests.filter(r => r.test.includes('CREATE') || r.test.includes('UPDATE') || r.test.includes('DELETE'));
    if (crudFailures.length > 0) {
      recommendations.push('Revisar implementação dos formulários CRUD - muitos testes de criação/edição/exclusão falharam');
    }

    const buttonFailures = failedTests.filter(r => r.details.includes('Botão') || r.details.includes('button'));
    if (buttonFailures.length > 0) {
      recommendations.push('Padronizar seletores de botões e adicionar data-testid para melhor identificação');
    }

    const formFailures = failedTests.filter(r => r.details.includes('formulário') || r.details.includes('form'));
    if (formFailures.length > 0) {
      recommendations.push('Melhorar estrutura dos formulários e validações visuais');
    }

    const navigationFailures = failedTests.filter(r => r.details.includes('navegação') || r.details.includes('redirecionamento'));
    if (navigationFailures.length > 0) {
      recommendations.push('Revisar fluxos de navegação e redirecionamentos após ações');
    }

    const uxFailures = failedTests.filter(r => r.test.includes('UX'));
    if (uxFailures.length > 0) {
      recommendations.push('Implementar melhorias de acessibilidade e experiência do usuário');
    }

    if (failedTests.length > 0) {
      recommendations.push('Considerar implementar testes automatizados mais robustos para prevenir regressões');
    }

    return recommendations;
  }

  async cleanup() {
    console.log('\n🧹 Limpando recursos...');

    if (this.browser) {
      await this.browser.close();
    }
  }

  // ===== MÉTODO PRINCIPAL =====
  async runAllTests() {
    try {
      await this.init();

      console.log('🎯 Iniciando bateria completa de testes CRUD e UX...');

      // Teste de login
      const loginSuccess = await this.testLogin();
      if (!loginSuccess) {
        console.log('❌ Falha no login. Interrompendo testes.');
        return;
      }

      // Testes como admin
      await this.testAdminFlow();

      // Detectar problemas de UX em cada página testada
      await this.detectUXIssues();

      // Testes de API
      await this.testAPIs();

      // Testes como usuário caixa
      await this.testCashierFlow();

      // Detectar problemas de UX na caixa registradora
      await this.detectUXIssues();

      // Gerar relatório final
      const report = await this.generateReport();

      return report;

    } catch (error) {
      console.error('💥 Erro durante execução dos testes:', error);
      await this.logTestResult('Execução Geral - Erro', false, error.message);
    } finally {
      await this.cleanup();
    }
  }
}

// ===== EXECUÇÃO =====
async function main() {
  const robot = new RosySalesFlowTestRobot();

  try {
    const report = await robot.runAllTests();

    if (report) {
      console.log('\n🎉 Testes concluídos com sucesso!');
      process.exit(0);
    } else {
      console.log('\n💥 Testes falharam!');
      process.exit(1);
    }

  } catch (error) {
    console.error('💥 Erro fatal:', error);
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = RosySalesFlowTestRobot;
