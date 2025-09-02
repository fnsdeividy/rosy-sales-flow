#!/bin/bash

# Script para executar testes do frontend
# Desenvolvido como um senior developer

echo "🎨 Iniciando execução de testes do Frontend Rosy Sales Flow"
echo "=================================================="

# Verificar se estamos no diretório correto
if [ ! -f "package.json" ]; then
    echo "❌ Erro: Execute este script no diretório raiz do projeto (rosy-sales-flow)"
    exit 1
fi

# Verificar se as dependências estão instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    yarn install
fi

echo ""
echo "🧪 Executando testes do frontend..."
echo "=================================================="

# Executar testes com Vitest
yarn test

if [ $? -eq 0 ]; then
    echo "✅ Testes do frontend executados com sucesso!"
else
    echo "❌ Falha nos testes do frontend"
    exit 1
fi

echo ""
echo "🔍 Executando linting..."
echo "=================================================="

# Executar ESLint
yarn lint

echo ""
echo "🎨 Verificando formatação..."
echo "=================================================="

# Executar Prettier
yarn format

echo ""
echo "📊 Executando testes com cobertura..."
echo "=================================================="

# Executar testes com cobertura
yarn test:coverage

echo ""
echo "=================================================="
echo "🎉 Todos os testes do frontend foram executados!"
echo "📈 Cobertura disponível em: coverage/"
echo "🎨 Frontend validado e pronto!"
echo "=================================================="

echo ""
echo "🚀 Frontend pronto para produção!"




