# 🤖 Robô de Testes Automatizados - Produtos de Limpeza PDV

Este robô em Puppeteer testa automaticamente toda a aplicação Produtos de Limpeza PDV, simulando o comportamento de usuários reais e verificando todas as funcionalidades do sistema.

## 📋 Funcionalidades Testadas

### 👑 **Usuário Admin (Acesso Completo)**
- ✅ **Dashboard**: Visualização de estatísticas e gráficos
- ✅ **Gestão de Produtos**: Criação, edição e listagem de produtos
- ✅ **Gestão de Estoque**: Controle de estoque e ajustes
- ✅ **Gestão de Lojas**: Criação e gerenciamento de lojas
- ✅ **Gestão de Usuários**: Criação e administração de usuários
- ✅ **Gestão de Vendas**: Visualização de vendas realizadas
- ✅ **Gestão de Caixa**: Controle de movimentações financeiras
- ✅ **Configurações**: Acesso às configurações do sistema

### 🛒 **Usuário Caixa (Acesso Restrito)**
- ✅ **Caixa Registradora**: Interface completa de vendas
- ✅ **Busca de Produtos**: Pesquisa por nome, SKU ou código de barras
- ✅ **Carrinho de Compras**: Adição e remoção de produtos
- ✅ **Formas de Pagamento**: Dinheiro, cartão, PIX
- ✅ **Cálculo de Troco**: Sistema automático de troco
- ✅ **Acesso Restrito**: Verificação de que não pode acessar áreas administrativas

### 🔐 **Sistema de Autenticação**
- ✅ **Login**: Autenticação com email e senha
- ✅ **Controle de Acesso**: Redirecionamento baseado em roles
- ✅ **Logout**: Encerramento de sessão

### 🌐 **APIs do Backend**
- ✅ **Autenticação**: `/auth/login`
- ✅ **Produtos**: `/products`
- ✅ **Lojas**: `/stores`
- ✅ **Usuários**: `/users`
- ✅ **Vendas**: `/sales`
- ✅ **Fluxo de Caixa**: `/cashflow`

## 🚀 Como Usar

### 1. **Pré-requisitos**
```bash
# Certifique-se de que o backend está rodando
cd ../cloro-backend
npm run start:dev

# Certifique-se de que o frontend está rodando
cd ../rosy-sales-flow
npm run dev
```

### 2. **Instalação das Dependências**
```bash
# Instalar Puppeteer
./run-tests.sh --install

# Ou manualmente
npm install puppeteer --save-dev
```

### 3. **Executar Testes**

#### **Todos os Testes (Recomendado)**
```bash
./run-tests.sh
```

#### **Apenas Testes de Admin**
```bash
./run-tests.sh --admin
```

#### **Apenas Testes de Caixa**
```bash
./run-tests.sh --cashier
```

#### **Modo Headless (Sem Interface)**
```bash
./run-tests.sh --headless
```

#### **Ver Relatório do Último Teste**
```bash
./run-tests.sh --report
```

### 4. **Execução Manual**
```bash
# Executar diretamente o robô
node puppeteer-test-robot.js
```

## 📊 Relatórios e Screenshots

### **Relatório JSON**
Após a execução, um arquivo `test-report.json` é gerado com:
- Resumo dos testes (total, aprovados, falharam, taxa de sucesso)
- Detalhes de cada teste executado
- Lista de screenshots capturados
- Timestamps de execução

### **Screenshots**
Todas as telas são capturadas automaticamente e salvas em `screenshots/`:
- `login-page.png` - Página de login
- `dashboard.png` - Dashboard principal
- `products-page.png` - Lista de produtos
- `cash-register.png` - Caixa registradora
- E muitos outros...

## 🔧 Configuração

### **URLs Padrão**
- **Frontend**: `http://localhost:5173`
- **Backend**: `http://localhost:3001/api/v1`

### **Credenciais de Teste**
- **Admin**: `admin@example.com` / `password123`
- **Caixa**: `caixa@example.com` / `password123`

### **Timeouts**
- **Navegação**: 30 segundos
- **Elementos**: 10 segundos
- **APIs**: 30 segundos

## 📈 Exemplo de Saída

```
🚀 Iniciando robô de testes do Rosy Sales Flow...
🔐 Testando sistema de login...
✅ Login - Página carregada: Formulário de login encontrado
✅ Login - Autenticação: Login realizado com sucesso

👑 Testando fluxo completo como ADMIN...
📊 Testando Dashboard...
✅ Dashboard - Carregamento: Dashboard carregado com sucesso
✅ Dashboard - Cards: Cards encontrados

📦 Testando gestão de produtos...
✅ Produtos - Página carregada: Lista de produtos encontrada
✅ Produtos - Criação: Produto criado com sucesso

🛒 Testando fluxo como USUÁRIO CAIXA...
✅ Login Caixa - Sucesso: Redirecionado para caixa registradora
✅ Caixa Registradora - Carregamento: Caixa registradora carregada
✅ Caixa Registradora - Busca: Campo de busca encontrado

============================================================
📊 RELATÓRIO FINAL DOS TESTES
============================================================
Total de testes: 45
✅ Testes aprovados: 42
❌ Testes falharam: 3
📈 Taxa de sucesso: 93.33%
📸 Screenshots: 28
📄 Relatório salvo: /path/to/test-report.json
============================================================
```

## 🐛 Solução de Problemas

### **Backend não está rodando**
```bash
cd ../cloro-backend
npm run start:dev
```

### **Frontend não está rodando**
```bash
npm run dev
```

### **Erro de dependências**
```bash
./run-tests.sh --install
```

### **Testes falhando**
1. Verifique se ambos os serviços estão rodando
2. Verifique se as credenciais estão corretas
3. Verifique se o banco de dados está configurado
4. Execute com `--headless` para ver logs detalhados

### **Screenshots não sendo gerados**
```bash
mkdir -p screenshots
chmod 755 screenshots
```

## 🔍 Detalhes Técnicos

### **Tecnologias Utilizadas**
- **Puppeteer**: Automação de navegador
- **Node.js**: Runtime JavaScript
- **Chrome/Chromium**: Navegador para testes

### **Estratégia de Testes**
1. **Testes de Interface**: Verificação de elementos visuais
2. **Testes de Funcionalidade**: Interação com formulários e botões
3. **Testes de Navegação**: Verificação de rotas e redirecionamentos
4. **Testes de API**: Verificação de endpoints do backend
5. **Testes de Permissões**: Verificação de controle de acesso

### **Cobertura de Testes**
- ✅ **Autenticação**: Login, logout, controle de sessão
- ✅ **Autorização**: Verificação de roles e permissões
- ✅ **CRUD Operations**: Create, Read, Update, Delete
- ✅ **Interface de Usuário**: Elementos visuais e interações
- ✅ **Fluxos de Negócio**: Processos completos de vendas
- ✅ **Integração**: Comunicação frontend-backend

## 📝 Personalização

### **Adicionar Novos Testes**
Edite o arquivo `puppeteer-test-robot.js` e adicione novos métodos:

```javascript
async testNovaFuncionalidade() {
  console.log('\n🆕 Testando nova funcionalidade...');
  
  try {
    await this.page.goto(`${this.baseUrl}/nova-pagina`);
    await this.waitForElement('selector');
    await this.takeScreenshot('nova-funcionalidade');
    
    // Seus testes aqui...
    
    await this.logTestResult('Nova Funcionalidade', true, 'Teste aprovado');
  } catch (error) {
    await this.logTestResult('Nova Funcionalidade', false, error.message);
  }
}
```

### **Modificar Credenciais**
Edite as credenciais no arquivo `puppeteer-test-robot.js`:

```javascript
// No método testLogin()
await emailInput.type('seu-email@exemplo.com');
await passwordInput.type('sua-senha');
```

### **Alterar URLs**
Modifique as URLs no construtor da classe:

```javascript
constructor() {
  this.baseUrl = 'http://localhost:3000'; // Sua URL
  this.apiUrl = 'http://localhost:8000/api'; // Sua API
}
```

## 🎯 Objetivos dos Testes

Este robô foi criado para:

1. **Validar Funcionalidades**: Garantir que todas as features estão funcionando
2. **Testar Controle de Acesso**: Verificar se usuários veem apenas o que devem
3. **Simular Uso Real**: Reproduzir comportamentos de usuários reais
4. **Detectar Regressões**: Identificar problemas após mudanças no código
5. **Documentar Funcionalidades**: Screenshots servem como documentação visual
6. **Automatizar QA**: Reduzir trabalho manual de testes

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique este README
2. Execute `./run-tests.sh --help`
3. Verifique os logs de execução
4. Consulte o arquivo `test-report.json` para detalhes

---

**Desenvolvido por**: Deividy Ferreira  
**Data**: Janeiro 2025  
**Versão**: 1.0.0
