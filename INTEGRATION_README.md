# Integração com Backend - Produtos de Limpeza PDV

Este documento descreve como configurar e integrar o frontend com o backend.

## Configuração do Ambiente

### 1. Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```bash
# Configurações da API
VITE_API_URL=http://localhost:3001

# Configurações de desenvolvimento
VITE_DEV_MODE=true

# Configurações de autenticação (opcional)
VITE_AUTH_ENABLED=true

# Configurações de debug
VITE_DEBUG_MODE=true
```

### 2. Configuração da API

O sistema está configurado para se conectar ao backend através do arquivo `src/config/app.config.ts`. As principais configurações são:

- **BASE_URL**: URL base da API (padrão: http://localhost:3001)
- **TIMEOUT**: Timeout das requisições (padrão: 10 segundos)
- **RETRY_ATTEMPTS**: Tentativas de retry (padrão: 3)

## Serviços Implementados

### 1. Autenticação (`auth.service.ts`)
- Login/Logout
- Gerenciamento de tokens
- Refresh de tokens

### 2. Produtos (`products.service.ts`)
- CRUD de produtos
- Busca e filtros
- Upload de imagens

### 3. Estoque (`stock.service.ts`)
- Controle de estoque
- Movimentações
- Alertas de estoque baixo

### 4. Vendas (`sales.service.ts`)
- CRUD de vendas
- Status de vendas
- Estatísticas

### 5. Usuários (`users.service.ts`)
- CRUD de usuários
- Gerenciamento de perfis
- Controle de acesso

### 6. Lojas (`stores.service.ts`)
- CRUD de lojas
- Gerenciamento de filiais
- Localização

### 7. Notas Fiscais (`invoices.service.ts`)
- CRUD de notas fiscais
- Emissão e envio
- Download em PDF/XML

### 8. Fluxo de Caixa (`cashflow.service.ts`)
- Transações financeiras
- Relatórios
- Exportação de dados

## Hooks React Implementados

### 1. `useProducts`
- Gerenciamento de produtos
- Paginação
- Filtros

### 2. `useStock`
- Controle de estoque
- Alertas
- Estatísticas

### 3. `useSales`
- Gerenciamento de vendas
- Status e ações
- Paginação

### 4. `useUsers`
- Gerenciamento de usuários
- Perfis e permissões
- Ativação/desativação

### 5. `useStores`
- Gerenciamento de lojas
- Status e manutenção
- Localização

### 6. `useInvoices`
- Gerenciamento de notas fiscais
- Emissão e envio
- Download

### 7. `useCashFlow`
- Transações financeiras
- Relatórios
- Exportação

## Funcionalidades Implementadas

### ✅ Dashboard
- Métricas em tempo real
- Gráficos de vendas
- Indicadores de performance

### ✅ Vendas
- CRUD completo
- Status e ações
- Filtros e busca
- Paginação

### ✅ Produtos
- CRUD completo
- Categorias
- Imagens
- Filtros e busca

### ✅ Estoque
- Controle de quantidade
- Alertas automáticos
- Movimentações
- Relatórios

### ✅ Caixa
- Transações financeiras
- Categorias
- Relatórios
- Exportação

### ✅ Usuários
- CRUD completo
- Perfis e permissões
- Ativação/desativação
- Controle de acesso

### ✅ Lojas
- CRUD completo
- Status e manutenção
- Localização
- Gerenciamento de filiais

### ✅ Configurações
- Preferências do sistema
- Configurações de API
- Notificações
- Tema

### ✅ Notas Fiscais
- CRUD completo
- Emissão automática
- Envio por email
- Download em PDF/XML

## Como Usar

### 1. Instalação

```bash
npm install
# ou
yarn install
```

### 2. Configuração

1. Copie o arquivo `.env.example` para `.env`
2. Configure a URL da API
3. Configure as variáveis de desenvolvimento

### 3. Execução

```bash
npm run dev
# ou
yarn dev
```

### 4. Build para Produção

```bash
npm run build
# ou
yarn build
```

## Estrutura de Arquivos

```
src/
├── services/          # Serviços de API
├── hooks/            # Hooks React customizados
├── components/       # Componentes reutilizáveis
├── pages/           # Páginas da aplicação
├── config/          # Configurações
└── lib/             # Utilitários
```

## Tratamento de Erros

Todos os serviços implementam:

- Tratamento de erros HTTP
- Timeout de requisições
- Retry automático
- Notificações de erro
- Fallback para dados mock (em desenvolvimento)

## Paginação

Todas as listas implementam:

- Paginação automática
- Controles de navegação
- Indicadores de página atual
- Configuração de itens por página

## Filtros e Busca

Sistema de filtros implementado para:

- Busca por texto
- Filtros por status
- Filtros por data
- Filtros por categoria
- Filtros avançados

## Notificações

Sistema de notificações implementado com:

- Toast notifications
- Mensagens de sucesso
- Mensagens de erro
- Mensagens de aviso
- Auto-hide configurável

## Desenvolvimento

### Modo Debug

Ative o modo debug para:

- Logs de API
- Logs de estado
- Logs de performance
- Logs de erro detalhados

### Mock Data

Em desenvolvimento, o sistema pode usar dados mock:

- Produtos de exemplo
- Vendas de exemplo
- Usuários de exemplo
- Transações de exemplo

## Próximos Passos

1. **Formulários**: Implementar formulários de criação/edição
2. **Modais**: Adicionar modais para ações rápidas
3. **Relatórios**: Implementar relatórios avançados
4. **Dashboard**: Adicionar mais widgets e métricas
5. **Notificações**: Sistema de notificações em tempo real
6. **Offline**: Suporte para modo offline
7. **PWA**: Transformar em Progressive Web App

## Suporte

Para dúvidas ou problemas:

1. Verifique as configurações de ambiente
2. Confirme se o backend está rodando
3. Verifique os logs do console
4. Consulte a documentação da API
5. Abra uma issue no repositório 