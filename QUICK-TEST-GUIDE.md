# 🚀 Guia Rápido - Teste Completo da Plataforma

## ⚡ Execução Rápida

### Opção 1: Com servidor automático (Recomendado)
```bash
./run-full-test-with-server.sh
```
*Este script inicia o servidor automaticamente e executa todos os testes*

### Opção 2: Com servidor já rodando
```bash
# Terminal 1: Iniciar servidor
npm run dev

# Terminal 2: Executar testes
./run-full-platform-test.sh
```

### Opção 3: Teste manual
```bash
node puppeteer-full-platform-test.cjs
```

## 📋 O que será testado

✅ **Login** com `cassiobrr@gmail.com` / `admin123`  
✅ **Dashboard** - Carregamento e elementos  
✅ **Produtos** - CRUD completo  
✅ **Produção** - Materiais, Receitas, Ordens  
✅ **Vendas** - Lista e Caixa Registradora  
✅ **Estoque** - Listagem e Alertas  
✅ **Usuários** - Gestão de usuários  
✅ **Notas Fiscais** - Listagem e filtros  

## 📊 Resultados

- **Screenshots**: `./screenshots/full-test/`
- **Log completo**: `./full-platform-test-log.json`
- **Console**: Relatório em tempo real

## 🔧 Troubleshooting

**Erro de permissão:**
```bash
chmod +x *.sh
```

**Puppeteer não instalado:**
```bash
npm install puppeteer
```

**Servidor não inicia:**
```bash
npm install
npm run dev
```

## 📱 Contato

Em caso de problemas, verifique:
1. Node.js instalado (v16+)
2. Dependências instaladas (`npm install`)
3. Servidor rodando (`npm run dev`)
4. Backend acessível

---
*Teste criado para validar 100% da plataforma com CRUD completo*
