#!/bin/bash

echo "🚀 Iniciando processo de deploy do Produtos de Limpeza PDV..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para imprimir mensagens coloridas
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar se estamos no diretório correto
if [ ! -f "package.json" ]; then
    print_error "Este script deve ser executado no diretório raiz do frontend (rosy-sales-flow)"
    exit 1
fi

# 1. Verificar se há mudanças não commitadas
print_status "Verificando status do Git..."
if [ -n "$(git status --porcelain)" ]; then
    print_warning "Há mudanças não commitadas. Deseja continuar? (y/n)"
    read -r response
    if [ "$response" != "y" ]; then
        print_error "Deploy cancelado."
        exit 1
    fi
fi

# 2. Executar testes
print_status "Executando testes..."
npm run test:run
if [ $? -ne 0 ]; then
    print_error "Testes falharam. Deploy cancelado."
    exit 1
fi
print_success "Testes passaram!"

# 3. Verificar build
print_status "Verificando build..."
npm run build
if [ $? -ne 0 ]; then
    print_error "Build falhou. Deploy cancelado."
    exit 1
fi
print_success "Build bem-sucedido!"

# 4. Commit e push das mudanças (se houver)
if [ -n "$(git status --porcelain)" ]; then
    print_status "Commitando mudanças..."
    git add .
    git commit -m "chore: prepare for deployment"
    git push origin main
    print_success "Mudanças enviadas para o repositório!"
fi

# 5. Informações sobre o próximo passo
echo ""
print_success "✅ Preparação para deploy concluída!"
echo ""
print_status "📋 Próximos passos:"
echo "1. 🔧 Configure o backend no Render (se ainda não fez)"
echo "2. 🎨 Configure o frontend na Vercel (se ainda não fez)"
echo "3. 🔄 Atualize as variáveis de ambiente com as URLs de produção"
echo "4. 📖 Consulte o arquivo DEPLOY.md para instruções detalhadas"
echo ""
print_status "URLs importantes:"
echo "📚 Guia completo: ./DEPLOY.md"
echo "🔧 Render Dashboard: https://dashboard.render.com"
echo "🎨 Vercel Dashboard: https://vercel.com/dashboard"
echo ""
print_success "🎉 Pronto para deploy!"
