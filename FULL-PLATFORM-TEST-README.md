# 🧪 Teste Completo da Plataforma - Puppeteer

Este script executa um teste automatizado completo de toda a plataforma, navegando por todas as funcionalidades e testando operações CRUD.

## 📋 O que é testado

### 🔐 **Autenticação**
- Login com credenciais: `cassiobrr@gmail.com` / `admin123`
- Verificação de redirecionamento após login
- Detecção de erros de autenticação

### 📊 **Dashboard**
- Carregamento da página principal
- Verificação de cards, gráficos e métricas
- Elementos de navegação

### 📦 **Produtos**
- ✅ **Listagem**: Carregamento da lista de produtos
- ✅ **Criação**: Teste de criação de novo produto
- ✅ **Edição**: Teste de edição de produto existente
- ✅ **Validação**: Verificação de formulários

### 🏭 **Produção**
- **Matérias-Primas**: Teste de CRUD de materiais
- **Receitas**: Teste de criação e gestão de receitas (BOM)
- **Ordens de Produção**: Navegação e funcionalidades
- **Relatórios**: Carregamento de relatórios de produção

### 💰 **Vendas**
- **Lista de Vendas**: Carregamento e navegação
- **Caixa Registradora**: Teste da interface de vendas
- **Relatórios**: Verificação de relatórios de vendas

### 📦 **Estoque**
- **Lista de Estoque**: Carregamento de produtos em estoque
- **Movimentações**: Verificação de movimentações
- **Alertas**: Detecção de alertas de estoque baixo

### 👥 **Usuários**
- **Lista de Usuários**: Carregamento da gestão de usuários
- **Criação**: Teste de criação de novos usuários
- **Permissões**: Verificação de controles de acesso

### 🧾 **Notas Fiscais**
- **Lista**: Carregamento de notas fiscais
- **Filtros**: Teste de filtros e busca
- **Detalhes**: Navegação por detalhes

## 🚀 Como executar

### Pré-requisitos
1. **Servidor rodando**: Certifique-se que o frontend está rodando em `http://localhost:5173`
2. **Node.js instalado**: Versão 16+ recomendada
3. **Backend funcionando**: API deve estar acessível

### Execução Simples
```bash
# Tornar executável (apenas na primeira vez)
chmod +x run-full-platform-test.sh

# Executar o teste
./run-full-platform-test.sh
```

### Execução Manual
```bash
# Instalar dependências
npm install puppeteer

# Executar teste diretamente
node puppeteer-full-platform-test.cjs
```

## 📊 Resultados

### 📸 **Screenshots**
- Salvos em: `./screenshots/full-test/`
- Capturados em cada etapa importante
- Nomeados com timestamp e descrição

### 📄 **Log Detalhado**
- Arquivo: `./full-platform-test-log.json`
- Contém resultados completos de todos os testes
- Inclui erros encontrados e estatísticas

### 📈 **Métricas Coletadas**
- **Total de testes executados**
- **Taxa de sucesso/falha**
- **Tempo de execução**
- **Erros específicos por módulo**
- **Elementos UI encontrados**

## 🔍 Detecção de Erros

O script detecta automaticamente:

### 🔴 **Erros de Console**
- Erros JavaScript no console do navegador
- Warnings e mensagens de erro

### 🔴 **Erros de UI**
- Elementos com `role="alert"`
- Classes `.error` ou `.alert-destructive`
- Toasts de erro do sistema

### 🔴 **Erros de Navegação**
- Timeouts de carregamento
- Elementos não encontrados
- Falhas de redirecionamento

### 🔴 **Erros de API**
- Respostas de erro do backend
- Timeouts de requisição
- Dados não carregados

## 📋 Exemplo de Saída

```
🚀 === INICIANDO TESTE COMPLETO DA PLATAFORMA ===
📧 Usuário: cassiobrr@gmail.com
🌐 URL Base: http://localhost:5173

🔐 === TESTE DE LOGIN ===
✅ Login realizado com sucesso

📊 === TESTE DO DASHBOARD ===
✅ Dashboard carregado com sucesso

📦 === TESTE DE PRODUTOS ===
✅ Lista de produtos carregada
✅ Produto criado com sucesso
✅ Produto editado com sucesso

🏭 === TESTE DE PRODUÇÃO ===
✅ Material criado com sucesso
✅ Modal de receita aberto com sucesso
✅ Aba de ordens carregada
✅ Aba de relatórios carregada

📊 === RELATÓRIO FINAL ===
⏱️  Tempo de execução: 45230ms
📈 Total de testes: 8
✅ Testes aprovados: 7
❌ Testes falharam: 1
📊 Taxa de sucesso: 87.5%
```

## ⚙️ Configurações

### Modificar Credenciais
Edite o arquivo `puppeteer-full-platform-test.cjs`:
```javascript
const CONFIG = {
  baseUrl: 'http://localhost:5173',
  credentials: {
    email: 'seu-email@exemplo.com',
    password: 'sua-senha'
  },
  // ...
};
```

### Ajustar Timeouts
```javascript
const CONFIG = {
  timeout: 30000, // 30 segundos
  // ...
};
```

### Modo Headless
Para executar sem interface gráfica:
```javascript
const browser = await puppeteer.launch({
  headless: true, // Alterar para true
  // ...
});
```

## 🐛 Troubleshooting

### Erro: "Servidor não está rodando"
```bash
# Iniciar o servidor frontend
npm run dev
```

### Erro: "Puppeteer não encontrado"
```bash
# Instalar Puppeteer
npm install puppeteer
```

### Erro: "Timeout na navegação"
- Verificar se o backend está funcionando
- Aumentar timeout nas configurações
- Verificar conexão de rede

### Erro: "Elementos não encontrados"
- Interface pode ter mudado
- Verificar seletores no código
- Atualizar data-testids se necessário

## 📝 Personalização

### Adicionar Novos Testes
1. Criar função de teste em `tests` object
2. Adicionar ao array `testModules`
3. Implementar lógica específica

### Modificar Seletores
Atualizar seletores CSS/XPath conforme necessário:
```javascript
await utils.waitAndClick(page, 'seu-seletor-aqui');
```

### Adicionar Screenshots
```javascript
await utils.takeScreenshot(page, 'nome-do-screenshot');
```

## 🎯 Objetivos do Teste

1. **Validar funcionalidades críticas**
2. **Detectar regressões**
3. **Verificar integridade da UI**
4. **Monitorar performance**
5. **Documentar comportamento**

Este teste automatizado garante que toda a plataforma está funcionando corretamente após mudanças no código!
