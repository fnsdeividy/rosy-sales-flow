# 🚀 Guia de Deploy - Produtos de Limpeza PDV

## 📋 Pré-requisitos

- Conta no [Vercel](https://vercel.com) (para frontend)
- Conta no [Render](https://render.com) (para backend)
- Repositórios do código no GitHub

## 🔧 1. Deploy do Backend (Render)

### 1.1 Preparar Repositório
```bash
cd cloro-backend
git add .
git commit -m "feat: configure backend for Render deployment"
git push origin main
```

### 1.2 Criar Serviço no Render

1. **Acesse o Render Dashboard**: https://dashboard.render.com
2. **Clique em "New +"** → **"Web Service"**
3. **Conecte seu repositório** `cloro-backend`
4. **Configure o serviço**:
   - **Name**: `rosy-sales-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build && npx prisma generate`
   - **Start Command**: `npm run start:prod`

### 1.3 Configurar Banco de Dados

1. **Clique em "New +"** → **"PostgreSQL"**
2. **Configure**:
   - **Name**: `rosy-sales-db`
   - **Database Name**: `rosy_sales_db`
   - **User**: `rosy_user`
   - **Plan**: Free

### 1.4 Configurar Variáveis de Ambiente

No painel do Web Service, vá em **Environment** e adicione:

```
NODE_ENV=production
DATABASE_URL=[URL do PostgreSQL criado no Render]
JWT_SECRET=[Gerar uma chave secreta forte]
JWT_EXPIRES_IN=7d
PORT=10000
```

### 1.5 Deploy
- O deploy será automático após configurar
- URL do backend: `https://rosy-sales-backend.onrender.com`

## 🎨 2. Deploy do Frontend (Vercel)

### 2.1 Preparar Repositório
```bash
cd rosy-sales-flow
git add .
git commit -m "feat: configure frontend for Vercel deployment"
git push origin main
```

### 2.2 Deploy na Vercel

1. **Acesse o Vercel Dashboard**: https://vercel.com/dashboard
2. **Clique em "New Project"**
3. **Conecte seu repositório** `rosy-sales-flow`
4. **Configure o projeto**:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

### 2.3 Configurar Variáveis de Ambiente

Na configuração do projeto, adicione:

```
VITE_API_URL=https://rosy-sales-backend.onrender.com
VITE_APP_NAME=Produtos de Limpeza PDV
VITE_APP_VERSION=1.0.0
```

### 2.4 Deploy
- Deploy automático será iniciado
- URL do frontend: `https://seu-projeto.vercel.app`

## 🔄 3. Configuração Final

### 3.1 Atualizar CORS no Backend

Edite o arquivo `src/main.ts` no backend e substitua:
```typescript
'https://your-app-name.vercel.app'
```

Por sua URL real da Vercel.

### 3.2 Executar Migrações

No Render Dashboard, vá no seu serviço backend:
1. **Shell** → Abrir console
2. Execute: `npx prisma migrate deploy`
3. Execute: `npm run db:seed` (se necessário)

## 📱 4. Domínio Personalizado (Opcional)

### Para Vercel:
1. **Project Settings** → **Domains**
2. Adicione seu domínio personalizado
3. Configure DNS conforme instruções

### Para Render:
1. **Settings** → **Custom Domains**
2. Adicione seu domínio
3. Configure DNS conforme instruções

## 🔍 5. Monitoramento

### Logs do Backend (Render):
- Dashboard → Seu serviço → **Logs**

### Logs do Frontend (Vercel):
- Dashboard → Seu projeto → **Functions** → **Logs**

## 🚨 6. Troubleshooting

### Problemas Comuns:

1. **CORS Error**:
   - Verifique se a URL do frontend está no array de origins do backend
   - Confirme se está usando HTTPS em produção

2. **Database Connection Error**:
   - Verifique se a `DATABASE_URL` está correta
   - Confirme se as migrações foram executadas

3. **Build Error no Vercel**:
   - Verifique se todas as dependências estão no `package.json`
   - Confirme se não há erros de TypeScript

4. **API Calls Failing**:
   - Verifique se `VITE_API_URL` está definida corretamente
   - Confirme se o backend está rodando

## 📋 7. Checklist de Deploy

### Backend (Render):
- [ ] Repositório commitado e pushed
- [ ] Serviço web criado
- [ ] Banco PostgreSQL criado
- [ ] Variáveis de ambiente configuradas
- [ ] Migrações executadas
- [ ] Seeds executados (se necessário)
- [ ] CORS atualizado com URL do frontend

### Frontend (Vercel):
- [ ] Repositório commitado e pushed
- [ ] Projeto criado na Vercel
- [ ] Variáveis de ambiente configuradas
- [ ] Build bem-sucedido
- [ ] Deploy ativo

### Teste Final:
- [ ] Frontend carrega sem erros
- [ ] Login funciona
- [ ] API calls funcionam
- [ ] Todas as funcionalidades testadas

## 🎉 Deploy Concluído!

Seu sistema Produtos de Limpeza PDV está agora em produção:
- **Frontend**: https://seu-projeto.vercel.app
- **Backend**: https://rosy-sales-backend.onrender.com

Para atualizações futuras, basta fazer push para o repositório que o deploy será automático!
