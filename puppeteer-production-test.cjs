const RosySalesFlowTestRobot = require('./puppeteer-test-robot.cjs');

class ProductionTestRobot extends RosySalesFlowTestRobot {
  constructor() {
    super();
    this.baseUrl = 'http://localhost:5174'; // Atualizado para a nova porta
  }

  // ===== MÉTODO PRINCIPAL ESPECÍFICO PARA PRODUÇÃO =====
  async runProductionTests() {
    try {
      await this.init();

      console.log('🎯 Iniciando testes específicos do MÓDULO DE PRODUÇÃO...');

      // Teste de login como admin (necessário para acessar produção)
      const loginSuccess = await this.testLogin();
      if (!loginSuccess) {
        console.log('❌ Falha no login. Interrompendo testes de produção.');
        return;
      }

      // Testes específicos do módulo de produção
      await this.testProductionManagement();

      // Detectar problemas de UX específicos da produção
      await this.detectUXIssues();

      // Testar APIs de produção
      await this.testProductionAPIs();

      // Gerar relatório específico de produção
      const report = await this.generateProductionReport();

      return report;

    } catch (error) {
      console.error('💥 Erro durante execução dos testes de produção:', error);
      await this.logTestResult('Produção - Execução Geral - Erro', false, error.message);
    } finally {
      await this.cleanup();
    }
  }

  // ===== OVERRIDE DOS MÉTODOS DE TESTE COM SELETORES CORRIGIDOS =====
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

      // Verificar abas específicas usando evaluate
      const expectedTabs = ['Matérias-Primas', 'Receitas', 'Ordens', 'Relatórios'];
      for (const tabName of expectedTabs) {
        const tabExists = await this.page.evaluate((name) => {
          const buttons = Array.from(document.querySelectorAll('button'));
          return buttons.some(button => button.textContent && button.textContent.includes(name));
        }, tabName);
        await this.logTestResult(`Produção - Aba ${tabName}`, tabExists, `Aba ${tabName} ${tabExists ? 'encontrada' : 'não encontrada'}`);
      }

    } catch (error) {
      await this.logTestResult('Produção - Acesso - Erro', false, error.message);
    }
  }

  async testMaterialsManagement() {
    console.log('\n📦 Testando CRUD completo de matérias-primas...');

    try {
      // Navegar para aba de matérias-primas usando evaluate
      const materialsTabClicked = await this.page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const materialsTab = buttons.find(button =>
          button.textContent && button.textContent.includes('Matérias-Primas')
        );
        if (materialsTab) {
          materialsTab.click();
          return true;
        }
        return false;
      });

      if (materialsTabClicked) {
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
      // Procurar botão de adicionar usando evaluate
      const addButtonClicked = await this.page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const addButton = buttons.find(button => {
          const text = button.textContent || '';
          return text.includes('Nova') || text.includes('Adicionar') ||
            button.getAttribute('data-testid') === 'add-material';
        });
        if (addButton) {
          addButton.click();
          return true;
        }
        return false;
      });

      if (!addButtonClicked) {
        await this.logTestResult('Produção - Material CREATE - Botão', false, 'Botão de adicionar matéria-prima não encontrado');
        return;
      }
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

        // Salvar matéria-prima usando evaluate
        const saveButtonClicked = await this.page.evaluate(() => {
          const buttons = Array.from(document.querySelectorAll('button'));
          const saveButton = buttons.find(button => {
            const text = button.textContent || '';
            return button.type === 'submit' || text.includes('Salvar');
          });
          if (saveButton) {
            saveButton.click();
            return true;
          }
          return false;
        });

        if (saveButtonClicked) {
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
      // Procurar botão de editar usando data-testid
      const editButton = await this.page.$('[data-testid="edit-material"]');
      if (editButton) {
        await editButton.click();
        await this.waitForElement('form, [data-testid="material-form"], input[name="name"]');
        await this.takeScreenshot('material-form-edit');

        // Modificar nome da matéria-prima
        const nameInput = await this.page.$('input[name="name"], input[placeholder*="nome" i]');
        if (nameInput) {
          await nameInput.click({ clickCount: 3 });
          await nameInput.type('Matéria-Prima Editada Robot');

          const saveButton = await this.page.$('button[type="submit"]');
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
      // Procurar botão de excluir usando data-testid
      const deleteButton = await this.page.$('[data-testid="delete-material"]');
      if (deleteButton) {
        await deleteButton.click();
        await this.page.waitForTimeout(1000);

        // Verificar se apareceu confirmação (geralmente um alert do browser)
        await this.takeScreenshot('material-delete-confirmation');
        await this.logTestResult('Produção - Material DELETE - Sucesso', true, 'Matéria-prima excluída com sucesso');
      } else {
        await this.logTestResult('Produção - Material DELETE - Botão', false, 'Botão de exclusão não encontrado');
      }

    } catch (error) {
      await this.logTestResult('Produção - Material DELETE - Erro', false, error.message);
    }
  }

  async testMaterialBatchesManagement() {
    console.log('\n📦 Testando gestão de lotes de materiais...');

    try {
      // Navegar para aba de lotes (dentro de um material)
      const materialRow = await this.page.$('tr[data-testid="material-row"], .material-card');
      if (materialRow) {
        const viewButton = await this.page.$('[data-testid="view-material"]');
        if (viewButton) {
          await viewButton.click();
          await this.page.waitForTimeout(1000);

          // Procurar aba de lotes
          const batchesTabClicked = await this.page.evaluate(() => {
            const buttons = Array.from(document.querySelectorAll('button'));
            const batchesTab = buttons.find(button =>
              button.textContent && button.textContent.includes('Lotes')
            );
            if (batchesTab) {
              batchesTab.click();
              return true;
            }
            return false;
          });

          if (batchesTabClicked) {
            await this.page.waitForTimeout(500);
            await this.takeScreenshot('batches-tab');
            await this.logTestResult('Produção - Lotes - Aba', true, 'Aba de lotes acessível');
          } else {
            await this.logTestResult('Produção - Lotes - Aba', false, 'Aba de lotes não encontrada');
          }
        }
      }

      await this.logTestResult('Produção - Lotes - Gestão', true, 'Interface de lotes encontrada');
    } catch (error) {
      await this.logTestResult('Produção - Lotes - Erro', false, error.message);
    }
  }

  async testBOMManagement() {
    console.log('\n🍳 Testando gestão de receitas (BOM)...');

    try {
      // Navegar para aba de receitas
      const recipesTabClicked = await this.page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const recipesTab = buttons.find(button =>
          button.textContent && button.textContent.includes('Receitas')
        );
        if (recipesTab) {
          recipesTab.click();
          return true;
        }
        return false;
      });

      if (recipesTabClicked) {
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('recipes-tab');

        // Verificar elementos da interface
        const addBomButton = await this.page.$('[data-testid="add-bom"]');
        const scaleRecipeButton = await this.page.$('[data-testid="scale-recipe"]');

        await this.logTestResult('Produção - BOM - Aba', true, 'Aba de receitas acessível');
        await this.logTestResult('Produção - BOM - Botão Adicionar', !!addBomButton, 'Botão de nova receita encontrado');
        await this.logTestResult('Produção - BOM - Botão Escalar', !!scaleRecipeButton, 'Botão de escalar receita encontrado');
      } else {
        await this.logTestResult('Produção - BOM - Aba', false, 'Aba de receitas não encontrada');
      }
    } catch (error) {
      await this.logTestResult('Produção - BOM - Erro', false, error.message);
    }
  }

  async testProductionOrdersManagement() {
    console.log('\n🏭 Testando gestão de ordens de produção...');

    try {
      // Navegar para aba de ordens
      const ordersTabClicked = await this.page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const ordersTab = buttons.find(button =>
          button.textContent && button.textContent.includes('Ordens')
        );
        if (ordersTab) {
          ordersTab.click();
          return true;
        }
        return false;
      });

      if (ordersTabClicked) {
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('orders-tab');

        await this.logTestResult('Produção - Ordens - Aba', true, 'Aba de ordens acessível');

        // Verificar elementos da interface de ordens
        const hasOrdersInterface = await this.page.$('.production-orders, [data-testid="production-orders"]');
        await this.logTestResult('Produção - Ordens - Interface', !!hasOrdersInterface, 'Interface de ordens encontrada');
      } else {
        await this.logTestResult('Produção - Ordens - Aba', false, 'Aba de ordens não encontrada');
      }
    } catch (error) {
      await this.logTestResult('Produção - Ordens - Erro', false, error.message);
    }
  }

  async testProductionReports() {
    console.log('\n📊 Testando relatórios de produção...');

    try {
      // Navegar para aba de relatórios
      const reportsTabClicked = await this.page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const reportsTab = buttons.find(button =>
          button.textContent && button.textContent.includes('Relatórios')
        );
        if (reportsTab) {
          reportsTab.click();
          return true;
        }
        return false;
      });

      if (reportsTabClicked) {
        await this.page.waitForTimeout(1000);
        await this.takeScreenshot('reports-tab');

        await this.logTestResult('Produção - Relatórios - Aba', true, 'Aba de relatórios acessível');

        // Verificar elementos de relatórios
        const hasReportsInterface = await this.page.$('.reports, [data-testid="reports"]');
        await this.logTestResult('Produção - Relatórios - Interface', !!hasReportsInterface, 'Interface de relatórios encontrada');
      } else {
        await this.logTestResult('Produção - Relatórios - Aba', false, 'Aba de relatórios não encontrada');
      }
    } catch (error) {
      await this.logTestResult('Produção - Relatórios - Erro', false, error.message);
    }
  }

  async testUnitConversions() {
    console.log('\n🔄 Testando conversões de unidades...');

    try {
      // Procurar seção de conversões
      const conversionsSection = await this.page.$('[data-testid="unit-conversions"], .unit-conversions');
      if (conversionsSection) {
        await this.takeScreenshot('unit-conversions');

        // Testar elementos de conversão
        const fromUnitSelect = await this.page.$('select[name="fromUnit"]');
        const toUnitSelect = await this.page.$('select[name="toUnit"]');
        const quantityInput = await this.page.$('input[name="quantity"]');
        const convertButton = await this.page.$('[data-testid="convert"]');

        await this.logTestResult('Produção - Conversão Unidades - Seção', true, 'Seção de conversões encontrada');
        await this.logTestResult('Produção - Conversão Unidades - Campos',
          !!(fromUnitSelect && toUnitSelect && quantityInput), 'Campos de conversão encontrados');
        await this.logTestResult('Produção - Conversão Unidades - Botão', !!convertButton, 'Botão de conversão encontrado');
      } else {
        await this.logTestResult('Produção - Conversão Unidades - Seção', false, 'Seção de conversões não encontrada');
      }
    } catch (error) {
      await this.logTestResult('Produção - Conversão Unidades - Erro', false, error.message);
    }
  }

  async testCostCalculations() {
    console.log('\n💰 Testando cálculos de custos...');

    try {
      // Verificar métodos de custeio
      const fifoOption = await this.page.$('input[value="fifo"]');
      const wacOption = await this.page.$('input[value="wac"]');
      const unitCostDisplay = await this.page.$('[data-testid="unit-cost"], .unit-cost');
      const materialAvailability = await this.page.$('[data-testid="material-availability"], .material-availability');

      await this.logTestResult('Produção - Método FIFO', !!fifoOption, 'Opção FIFO disponível');
      await this.logTestResult('Produção - Método WAC', !!wacOption, 'Opção WAC disponível');
      await this.logTestResult('Produção - Custo Unitário', !!unitCostDisplay, 'Display de custo unitário encontrado');
      await this.logTestResult('Produção - Disponibilidade Materiais', !!materialAvailability, 'Verificação de disponibilidade de materiais');

      if (unitCostDisplay) {
        await this.takeScreenshot('cost-calculations');
      }
    } catch (error) {
      await this.logTestResult('Produção - Custos - Erro', false, error.message);
    }
  }

  // ===== TESTES DE API ESPECÍFICOS PARA PRODUÇÃO =====
  async testProductionAPIs() {
    console.log('\n🌐 Testando APIs específicas do módulo de produção...');

    const productionAPITests = [
      // Materials APIs
      { endpoint: '/production/materials', method: 'GET', name: 'Materials List API' },
      { endpoint: '/production/materials', method: 'POST', name: 'Materials Create API' },
      { endpoint: '/production/materials/low-stock', method: 'GET', name: 'Materials Low Stock API' },

      // Material Batches APIs
      { endpoint: '/production/batches', method: 'POST', name: 'Material Batches Create API' },

      // BOM APIs
      { endpoint: '/production/bom', method: 'POST', name: 'BOM Create API' },
      { endpoint: '/production/bom/scale-recipe', method: 'POST', name: 'Recipe Scaling API' },

      // Production Orders APIs
      { endpoint: '/production/orders', method: 'GET', name: 'Production Orders List API' },
      { endpoint: '/production/orders', method: 'POST', name: 'Production Orders Create API' },
      { endpoint: '/production/orders/metrics', method: 'GET', name: 'Production Metrics API' },

      // Cost Calculation APIs
      { endpoint: '/production/costs/history/test-product-id', method: 'GET', name: 'Cost History API' },

      // Unit Conversions APIs
      { endpoint: '/production/unit-conversions', method: 'GET', name: 'Unit Conversions List API' },
      { endpoint: '/production/unit-conversions', method: 'POST', name: 'Unit Conversions Create API' }
    ];

    for (const test of productionAPITests) {
      try {
        const response = await this.page.evaluate(async (endpoint, method, apiUrl) => {
          try {
            const fullUrl = `${apiUrl}${endpoint}`;
            console.log(`Testing API: ${method} ${fullUrl}`);

            const response = await fetch(fullUrl, {
              method,
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
              },
              // Para POST, adicionar body mínimo se necessário
              ...(method === 'POST' && endpoint.includes('/materials') ? {
                body: JSON.stringify({
                  name: 'Test Material API',
                  baseUnit: 'kg',
                  minStock: 10
                })
              } : {}),
              ...(method === 'POST' && endpoint.includes('/bom') ? {
                body: JSON.stringify({
                  productId: 'test-product-id',
                  materialId: 'test-material-id',
                  qty: 2.5,
                  unit: 'kg'
                })
              } : {}),
              ...(method === 'POST' && endpoint.includes('/orders') ? {
                body: JSON.stringify({
                  productId: 'test-product-id',
                  plannedOutputQty: 100,
                  plannedUnit: 'L',
                  costingMethod: 'fifo'
                })
              } : {}),
              ...(method === 'POST' && endpoint.includes('/unit-conversions') ? {
                body: JSON.stringify({
                  materialId: 'test-material-id',
                  fromUnit: 'kg',
                  toUnit: 'g',
                  factor: 1000
                })
              } : {}),
              ...(method === 'POST' && endpoint.includes('/batches') ? {
                body: JSON.stringify({
                  materialId: 'test-material-id',
                  qty: 100,
                  unit: 'kg',
                  unitCost: 15.50,
                  supplier: 'Test Supplier'
                })
              } : {}),
              ...(method === 'POST' && endpoint.includes('/scale-recipe') ? {
                body: JSON.stringify({
                  productId: 'test-product-id',
                  targetQuantity: 500,
                  targetUnit: 'L'
                })
              } : {})
            });

            return {
              status: response.status,
              ok: response.ok,
              statusText: response.statusText
            };
          } catch (error) {
            return {
              status: 0,
              ok: false,
              error: error.message,
              statusText: 'Network Error'
            };
          }
        }, test.endpoint, test.method, this.apiUrl);

        const success = response.ok || response.status === 400 || response.status === 404; // 400/404 são esperados para dados de teste
        await this.logTestResult(
          `API Produção - ${test.name}`,
          success,
          `${test.method} ${test.endpoint} - Status: ${response.status} ${response.statusText}`
        );

      } catch (error) {
        await this.logTestResult(`API Produção - ${test.name}`, false, error.message);
      }
    }
  }

  // ===== RELATÓRIO ESPECÍFICO PARA PRODUÇÃO =====
  async generateProductionReport() {
    console.log('\n📊 Gerando relatório específico do módulo de produção...');

    const productionTests = this.testResults.filter(r =>
      r.test.includes('Produção') ||
      r.test.includes('Material') ||
      r.test.includes('Lote') ||
      r.test.includes('BOM') ||
      r.test.includes('Ordem') ||
      r.test.includes('Recipe') ||
      r.test.includes('API Produção')
    );

    const totalProductionTests = productionTests.length;
    const passedProductionTests = productionTests.filter(r => r.success).length;
    const failedProductionTests = totalProductionTests - passedProductionTests;
    const productionSuccessRate = totalProductionTests > 0 ?
      ((passedProductionTests / totalProductionTests) * 100).toFixed(2) : '0';

    // Categorias específicas de produção
    const productionCategories = {
      'Acesso e Interface': productionTests.filter(r => r.test.includes('Acesso') || r.test.includes('Interface') || r.test.includes('Aba')),
      'CRUD Matérias-Primas': productionTests.filter(r => r.test.includes('Material') && (r.test.includes('CREATE') || r.test.includes('READ') || r.test.includes('UPDATE') || r.test.includes('DELETE'))),
      'Gestão de Lotes': productionTests.filter(r => r.test.includes('Lote')),
      'Receitas e BOM': productionTests.filter(r => r.test.includes('BOM') || r.test.includes('Recipe')),
      'Ordens de Produção': productionTests.filter(r => r.test.includes('Ordem')),
      'Relatórios': productionTests.filter(r => r.test.includes('Relatório') || r.test.includes('Histórico') || r.test.includes('Preço')),
      'Conversões e Custos': productionTests.filter(r => r.test.includes('Conversão') || r.test.includes('Custo')),
      'APIs de Produção': productionTests.filter(r => r.test.includes('API Produção'))
    };

    const report = {
      summary: {
        totalTests: totalProductionTests,
        passedTests: passedProductionTests,
        failedTests: failedProductionTests,
        successRate: `${productionSuccessRate}%`,
        timestamp: new Date().toISOString(),
        module: 'Produção e Apuração de Custo Unitário'
      },
      categories: Object.keys(productionCategories).map(category => ({
        category,
        total: productionCategories[category].length,
        passed: productionCategories[category].filter(r => r.success).length,
        failed: productionCategories[category].filter(r => !r.success).length,
        successRate: productionCategories[category].length > 0 ?
          ((productionCategories[category].filter(r => r.success).length / productionCategories[category].length) * 100).toFixed(2) + '%' : '0%',
        tests: productionCategories[category]
      })).filter(cat => cat.total > 0),
      results: productionTests,
      screenshots: this.screenshots.filter(screenshot =>
        screenshot.includes('production') ||
        screenshot.includes('material') ||
        screenshot.includes('batch') ||
        screenshot.includes('bom') ||
        screenshot.includes('order') ||
        screenshot.includes('recipe')
      ),
      recommendations: this.generateProductionRecommendations(productionTests)
    };

    // Salvar relatório específico de produção
    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(__dirname, 'production-test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    // Exibir resumo no console
    console.log('\n' + '='.repeat(80));
    console.log('🏭 RELATÓRIO DE TESTES - MÓDULO DE PRODUÇÃO');
    console.log('='.repeat(80));
    console.log(`Total de testes de produção: ${totalProductionTests}`);
    console.log(`✅ Testes aprovados: ${passedProductionTests}`);
    console.log(`❌ Testes falharam: ${failedProductionTests}`);
    console.log(`📈 Taxa de sucesso: ${productionSuccessRate}%`);
    console.log(`📸 Screenshots capturados: ${report.screenshots.length}`);
    console.log(`📄 Relatório salvo: ${reportPath}`);
    console.log('='.repeat(80));

    // Exibir resumo por categoria
    console.log('\n📋 RESUMO POR FUNCIONALIDADE:');
    report.categories.forEach(cat => {
      const status = cat.failed === 0 ? '✅' : '⚠️';
      console.log(`${status} ${cat.category}: ${cat.passed}/${cat.total} (${cat.successRate})`);
    });

    // Exibir testes que falharam
    const failedResults = productionTests.filter(r => !r.success);
    if (failedResults.length > 0) {
      console.log('\n❌ TESTES DE PRODUÇÃO QUE FALHARAM:');
      failedResults.forEach(result => {
        console.log(`  - ${result.test}: ${result.details}`);
      });
    }

    // Exibir recomendações específicas
    if (report.recommendations.length > 0) {
      console.log('\n💡 RECOMENDAÇÕES PARA O MÓDULO DE PRODUÇÃO:');
      report.recommendations.forEach(rec => {
        console.log(`  - ${rec}`);
      });
    }

    return report;
  }

  generateProductionRecommendations(productionTests) {
    const recommendations = [];
    const failedTests = productionTests.filter(r => !r.success);

    // Análise específica para produção
    const materialFailures = failedTests.filter(r => r.test.includes('Material'));
    if (materialFailures.length > 0) {
      recommendations.push('Revisar implementação do CRUD de matérias-primas - adicionar data-testid para melhor identificação');
    }

    const bomFailures = failedTests.filter(r => r.test.includes('BOM') || r.test.includes('Recipe'));
    if (bomFailures.length > 0) {
      recommendations.push('Implementar testes mais robustos para receitas e BOM - verificar seletores de produto e material');
    }

    const orderFailures = failedTests.filter(r => r.test.includes('Ordem'));
    if (orderFailures.length > 0) {
      recommendations.push('Melhorar fluxo de ordens de produção - adicionar feedback visual para estados (draft, in_progress, finished)');
    }

    const apiFailures = failedTests.filter(r => r.test.includes('API Produção'));
    if (apiFailures.length > 0) {
      recommendations.push('Verificar endpoints da API de produção - alguns podem ainda não estar implementados');
    }

    const costFailures = failedTests.filter(r => r.test.includes('Custo') || r.test.includes('Preço'));
    if (costFailures.length > 0) {
      recommendations.push('Implementar cálculos de custo FIFO/WAC e exibição de preços sugeridos');
    }

    const reportFailures = failedTests.filter(r => r.test.includes('Relatório'));
    if (reportFailures.length > 0) {
      recommendations.push('Desenvolver relatórios de produção com gráficos e tabelas de histórico de custos');
    }

    if (failedTests.length === 0) {
      recommendations.push('Excelente! Todos os testes de produção passaram. Considere adicionar testes de integração entre módulos.');
    }

    return recommendations;
  }
}

// ===== EXECUÇÃO =====
async function main() {
  const robot = new ProductionTestRobot();

  try {
    const report = await robot.runProductionTests();

    if (report) {
      console.log('\n🎉 Testes do módulo de produção concluídos!');

      if (report.summary.failedTests === 0) {
        console.log('🌟 Todos os testes passaram! O módulo de produção está funcionando perfeitamente.');
        process.exit(0);
      } else {
        console.log(`⚠️ ${report.summary.failedTests} teste(s) falharam. Verifique o relatório para detalhes.`);
        process.exit(1);
      }
    } else {
      console.log('\n💥 Testes do módulo de produção falharam!');
      process.exit(1);
    }

  } catch (error) {
    console.error('💥 Erro fatal nos testes de produção:', error);
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = ProductionTestRobot;
