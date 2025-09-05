# 🚀 Deploy Rápido - Produtos de Limpeza PDV

## ⚡ Deploy em 5 Minutos

### 1️⃣ Preparar para Deploy
```bash
./scripts/deploy.sh
```

### 2️⃣ Deploy Backend (Render)
1. Vá para [Render Dashboard](https://dashboard.render.com)
2. **New +** → **Web Service**
3. Conecte o repositório `cloro-backend`
4. Configure:
   - **Build**: `npm install && npm run build && npx prisma generate`
   - **Start**: `npm run start:prod`

### 3️⃣ Deploy Frontend (Vercel)
1. Vá para [Vercel Dashboard](https://vercel.com/dashboard)
2. **New Project**
3. Conecte o repositório `rosy-sales-flow`
4. Configure variável: `VITE_API_URL=https://seu-backend.onrender.com`

### 4️⃣ Configurar Banco
No Render:
1. **New +** → **PostgreSQL**
2. Copie a URL do banco
3. Adicione como `DATABASE_URL` no backend

### 5️⃣ Testar
Acesse sua URL da Vercel e teste o login!

## 📖 Guia Completo
Para instruções detalhadas, consulte: [DEPLOY.md](./DEPLOY.md)

## 🆘 Suporte
- ❌ **CORS Error**: Adicione sua URL Vercel no `main.ts` do backend
- 🔌 **API Error**: Verifique se `VITE_API_URL` está correto
- 🗄️ **DB Error**: Execute `npx prisma migrate deploy` no console do Render

## 🎉 Pronto!
Seu sistema estará online em poucos minutos!
