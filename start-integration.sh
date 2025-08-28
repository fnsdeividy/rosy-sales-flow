#!/bin/bash

echo "🚀 Iniciando integração Frontend + Backend"
echo "=========================================="

# Função para verificar se uma porta está em uso
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "❌ Porta $1 já está em uso"
        return 1
    else
        echo "✅ Porta $1 está livre"
        return 0
    fi
}

# Verificar portas
echo "🔍 Verificando portas..."
check_port 3001 || exit 1
check_port 5173 || exit 1

# Iniciar Backend
echo ""
echo "🔧 Iniciando Backend (NestJS)..."
cd cloro-backend

# Verificar se as dependências estão instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências do backend..."
    yarn install
fi

# Iniciar backend em background
echo "🚀 Iniciando backend na porta 3001..."
yarn start:dev &
BACKEND_PID=$!

# Aguardar backend inicializar
echo "⏳ Aguardando backend inicializar..."
sleep 10

# Verificar se backend está rodando
if curl -s http://localhost:3001 > /dev/null; then
    echo "✅ Backend iniciado com sucesso!"
else
    echo "❌ Falha ao iniciar backend"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

# Iniciar Frontend
echo ""
echo "🎨 Iniciando Frontend (React)..."
cd ../rosy-sales-flow

# Verificar se as dependências estão instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências do frontend..."
    npm install
fi

# Iniciar frontend
echo "🚀 Iniciando frontend na porta 5173..."
npm run dev &
FRONTEND_PID=$!

# Aguardar frontend inicializar
echo "⏳ Aguardando frontend inicializar..."
sleep 5

# Verificar se frontend está rodando
if curl -s http://localhost:5173 > /dev/null; then
    echo "✅ Frontend iniciado com sucesso!"
else
    echo "❌ Falha ao iniciar frontend"
    kill $FRONTEND_PID 2>/dev/null
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

echo ""
echo "🎉 Integração iniciada com sucesso!"
echo "=================================="
echo "🌐 Frontend: http://localhost:5173"
echo "🔧 Backend:  http://localhost:3001"
echo ""
echo "📝 Para parar os serviços, pressione Ctrl+C"
echo ""

# Função para limpar processos ao sair
cleanup() {
    echo ""
    echo "🛑 Parando serviços..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Serviços parados"
    exit 0
}

# Capturar Ctrl+C
trap cleanup SIGINT

# Manter script rodando
wait 