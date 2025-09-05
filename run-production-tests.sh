#!/bin/bash

# Script para executar testes específicos do módulo de produção
# Autor: AI Assistant
# Data: $(date +%Y-%m-%d)

echo "🏭 INICIANDO TESTES DO MÓDULO DE PRODUÇÃO"
echo "========================================"

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js não está instalado${NC}"
    exit 1
fi

# Verificar se o arquivo de teste existe
if [ ! -f "puppeteer-production-test.cjs" ]; then
    echo -e "${RED}❌ Arquivo de teste não encontrado: puppeteer-production-test.cjs${NC}"
    exit 1
fi

# Verificar se as dependências estão instaladas
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⚠️ Dependências não encontradas. Executando npm install...${NC}"
    npm install
fi

# Verificar se o frontend está rodando
echo -e "${BLUE}🔍 Verificando se o frontend está rodando...${NC}"
if ! curl -s http://localhost:5174 > /dev/null; then
    echo -e "${YELLOW}⚠️ Frontend não está rodando na porta 5174${NC}"
    echo -e "${YELLOW}   Tentando porta 5173...${NC}"
    if ! curl -s http://localhost:5173 > /dev/null; then
        echo -e "${RED}❌ Frontend não está rodando. Execute 'npm run dev' primeiro${NC}"
        exit 1
    else
        echo -e "${GREEN}✅ Frontend encontrado na porta 5173${NC}"
        # Atualizar URL no teste se necessário
        sed -i.bak 's/localhost:5174/localhost:5173/g' puppeteer-production-test.cjs
    fi
else
    echo -e "${GREEN}✅ Frontend encontrado na porta 5174${NC}"
fi

# Verificar se o backend está rodando
echo -e "${BLUE}🔍 Verificando se o backend está rodando...${NC}"
if ! curl -s http://localhost:3001/api/v1/auth/validate-token > /dev/null; then
    echo -e "${RED}❌ Backend não está rodando na porta 3001${NC}"
    echo -e "${YELLOW}   Execute o backend primeiro com 'npm run start:dev'${NC}"
    exit 1
else
    echo -e "${GREEN}✅ Backend encontrado na porta 3001${NC}"
fi

# Criar diretório de screenshots se não existir
mkdir -p screenshots

# Executar testes de produção
echo -e "${BLUE}🚀 Iniciando testes do módulo de produção...${NC}"
echo ""

# Executar com timeout de 10 minutos
timeout 600 node puppeteer-production-test.cjs

# Capturar código de saída
EXIT_CODE=$?

echo ""
echo "========================================"

# Verificar resultado
if [ $EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}🎉 TESTES DE PRODUÇÃO CONCLUÍDOS COM SUCESSO!${NC}"
    echo ""
    echo "📊 Relatórios gerados:"
    echo "  - production-test-report.json"
    echo "  - Screenshots na pasta screenshots/"
    echo ""
    echo -e "${GREEN}✅ O módulo de produção está funcionando corretamente!${NC}"
elif [ $EXIT_CODE -eq 124 ]; then
    echo -e "${RED}⏰ TIMEOUT: Testes levaram mais de 10 minutos para executar${NC}"
    exit 1
else
    echo -e "${RED}❌ TESTES DE PRODUÇÃO FALHARAM${NC}"
    echo ""
    echo "📋 Verifique os seguintes arquivos para detalhes:"
    echo "  - production-test-report.json (se gerado)"
    echo "  - Screenshots na pasta screenshots/"
    echo ""
    echo -e "${YELLOW}💡 Dicas para resolver problemas:${NC}"
    echo "  1. Verifique se o backend tem o módulo de produção implementado"
    echo "  2. Confirme se as rotas da API estão funcionando"
    echo "  3. Verifique se o frontend tem a página /producao acessível"
    echo "  4. Execute os testes completos com: node puppeteer-test-robot.cjs"
    exit 1
fi

# Mostrar resumo dos arquivos gerados
echo ""
echo "📁 Arquivos gerados:"
if [ -f "production-test-report.json" ]; then
    echo -e "  ${GREEN}✅ production-test-report.json${NC}"
else
    echo -e "  ${RED}❌ production-test-report.json (não gerado)${NC}"
fi

SCREENSHOT_COUNT=$(find screenshots -name "*production*" -o -name "*material*" -o -name "*batch*" -o -name "*bom*" -o -name "*order*" 2>/dev/null | wc -l)
echo -e "  ${GREEN}✅ $SCREENSHOT_COUNT screenshot(s) de produção${NC}"

echo ""
echo -e "${BLUE}🏭 Testes do módulo de produção finalizados!${NC}"
