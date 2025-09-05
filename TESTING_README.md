# 🧪 Sistema de Testes - Produtos de Limpeza PDV

Este documento descreve o sistema completo de testes implementado para o projeto Produtos de Limpeza PDV, desenvolvido com padrões de senior developer.

## 📋 Visão Geral

O sistema de testes foi projetado para cobrir todas as funcionalidades do sistema, incluindo:

- ✅ **Backend (NestJS + Prisma)**: Testes unitários, de integração e e2e
- ✅ **Frontend (React + TypeScript)**: Testes de componentes e serviços
- ✅ **Integração**: Testes de conectividade entre sistemas
- ✅ **Qualidade**: Linting, formatação e auditoria de segurança
- ✅ **Cobertura**: Relatórios detalhados de cobertura de código

## 🚀 Execução Rápida

### Executar Todos os Testes
```bash
# No diretório raiz do projeto
chmod +x scripts/run-all-tests.sh
./scripts/run-all-tests.sh
```

### Executar Testes do Backend
```bash
cd cloro-backend
chmod +x scripts/run-tests.sh
./scripts/run-tests.sh
```

### Executar Testes do Frontend
```bash
chmod +x scripts/run-frontend-tests.sh
./scripts/run-frontend-tests.sh
```

## 🏗️ Estrutura dos Testes

### Backend (cloro-backend/)

```
cloro-backend/
├── src/modules/stock/
│   ├── stock.service.spec.ts          # Testes unitários do serviço
│   ├── stock.controller.spec.ts       # Testes unitários do controller
│   └── stock.integration.spec.ts      # Testes de integração
├── scripts/
│   └── run-tests.sh                   # Script de execução
└── test/                              # Testes e2e
```

### Frontend (src/)

```
src/
├── services/__tests__/
│   └── stock.service.test.ts          # Testes dos serviços
├── test/
│   └── setup.ts                       # Configuração dos testes
└── vitest.config.ts                   # Configuração do Vitest
```

## 🧪 Tipos de Testes

### 1. Testes Unitários

#### Backend (Jest)
```bash
cd cloro-backend
yarn test                              # Executar todos os testes
yarn test --coverage                   # Com cobertura
yarn test --watch                      # Modo watch
yarn test src/modules/stock           # Testes específicos
```

#### Frontend (Vitest)
```bash
yarn test                              # Executar todos os testes
yarn test:coverage                     # Com cobertura
yarn test:watch                        # Modo watch
yarn test:ui                           # Interface gráfica
```

### 2. Testes de Integração

```bash
cd cloro-backend
yarn test:e2e                          # Testes end-to-end
```

### 3. Testes de Qualidade

```bash
# Linting
yarn lint                              # Verificar código
yarn lint:fix                          # Corrigir automaticamente

# Formatação
yarn format                            # Formatar código
yarn format:check                      # Verificar formatação

# Verificação de tipos
yarn type-check                        # Verificar TypeScript
```

## 🔧 Configuração

### Variáveis de Ambiente

#### Backend (.env.test)
```env
NODE_ENV=test
DATABASE_URL="postgresql://cloro_user:cloro_password@localhost:5433/cloro_test_db"
JWT_SECRET=test-secret-key
JWT_EXPIRES_IN=1h
```

#### Frontend (vitest.config.ts)
```typescript
define: {
  'import.meta.env.VITE_API_URL': JSON.stringify('http://localhost:3001'),
  'import.meta.env.VITE_DEV_MODE': JSON.stringify('true'),
}
```

### Banco de Dados de Teste

O sistema automaticamente:
1. Cria um banco de teste separado
2. Executa migrações
3. Popula com dados de seed
4. Limpa após os testes

## 📊 Cobertura de Testes

### Backend
- **Statements**: 80%+
- **Branches**: 80%+
- **Functions**: 80%+
- **Lines**: 80%+

### Frontend
- **Statements**: 80%+
- **Branches**: 80%+
- **Functions**: 80%+
- **Lines**: 80%+

## 🎯 Casos de Teste Implementados

### Módulo Stock (Backend)

#### Serviço (StockService)
- ✅ Criação de estoque
- ✅ Validações de quantidade
- ✅ Busca por ID, produto, loja
- ✅ Atualização de estoque
- ✅ Exclusão de estoque
- ✅ Alertas de estoque baixo
- ✅ Validações de negócio

#### Controller (StockController)
- ✅ Endpoints REST
- ✅ Validação de parâmetros
- ✅ Tratamento de erros
- ✅ Filtros de consulta

#### Integração
- ✅ CRUD completo
- ✅ Validações de banco
- ✅ Relacionamentos (Product, Store)

### Frontend

#### Serviços
- ✅ Comunicação com API
- ✅ Tratamento de erros
- ✅ Validação de dados
- ✅ Mocks para testes

#### Utilitários de Teste
- ✅ Setup automático
- ✅ Mocks de APIs
- ✅ Helpers de eventos
- ✅ Configuração de ambiente

## 🚨 Tratamento de Erros

### Validações de Negócio
- Quantidade não pode ser negativa
- Quantidade não pode exceder máximo
- Quantidade não pode ser menor que mínimo
- Produto e loja são obrigatórios

### Validações de API
- Endpoints protegidos por JWT
- Validação de DTOs com class-validator
- Tratamento de erros HTTP
- Logs estruturados

## 🔒 Segurança

### Auditoria Automática
```bash
# Verificar vulnerabilidades
npm audit --audit-level moderate
```

### Validações
- ✅ Sanitização de inputs
- ✅ Validação de tipos
- ✅ Verificação de permissões
- ✅ Rate limiting (configurável)

## 📈 Monitoramento

### Logs de Teste
- Timestamps precisos
- Níveis de log configuráveis
- Formato estruturado
- Filtros por ambiente

### Métricas
- Tempo de execução
- Taxa de sucesso
- Cobertura de código
- Performance de queries

## 🛠️ Manutenção

### Adicionar Novos Testes

#### Backend
```typescript
// stock.service.spec.ts
describe('newFeature', () => {
  it('should work correctly', async () => {
    // Teste aqui
  });
});
```

#### Frontend
```typescript
// newComponent.test.tsx
import { render, screen } from '@testing-library/react';
import { NewComponent } from './NewComponent';

describe('NewComponent', () => {
  it('should render correctly', () => {
    render(<NewComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

### Atualizar Configurações

#### Jest (Backend)
```javascript
// jest.config.js
module.exports = {
  // Configurações aqui
};
```

#### Vitest (Frontend)
```typescript
// vitest.config.ts
export default defineConfig({
  // Configurações aqui
});
```

## 🚀 CI/CD

### Pipeline de Teste
1. **Build**: Compilação e verificação de tipos
2. **Lint**: Verificação de qualidade de código
3. **Test**: Execução de testes unitários
4. **Integration**: Testes de integração
5. **Coverage**: Relatório de cobertura
6. **Security**: Auditoria de vulnerabilidades

### Comandos de CI
```bash
# Instalar dependências
yarn install --frozen-lockfile

# Executar testes
yarn test:ci

# Verificar cobertura
yarn test:coverage

# Build de produção
yarn build:check
```

## 📝 Relatórios

### Cobertura
- **HTML**: `coverage/index.html`
- **JSON**: `coverage/coverage-summary.json`
- **Console**: Resumo no terminal

### Logs
- **Backend**: `logs/` (configurável)
- **Frontend**: Console do navegador
- **Testes**: Terminal com detalhes

## 🔍 Debugging

### Backend
```bash
# Modo debug
yarn test:debug

# Logs detalhados
DEBUG=* yarn test
```

### Frontend
```bash
# Interface gráfica
yarn test:ui

# Modo debug
yarn test:debug
```

## 📚 Recursos Adicionais

### Documentação
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)

### Ferramentas
- **Jest**: Framework de teste do backend
- **Vitest**: Framework de teste do frontend
- **Testing Library**: Utilitários para testes de React
- **Supertest**: Testes de API HTTP
- **Prisma**: Cliente de banco para testes

## 🎉 Conclusão

O sistema de testes implementado segue as melhores práticas de desenvolvimento e garante:

- **Qualidade**: Código testado e validado
- **Confiabilidade**: Funcionalidades verificadas
- **Manutenibilidade**: Fácil adição de novos testes
- **Segurança**: Vulnerabilidades detectadas
- **Performance**: Métricas de qualidade

Para executar os testes, use os scripts fornecidos ou execute os comandos manualmente conforme documentado acima.

---

**Desenvolvido com ❤️ seguindo padrões de senior developer**




