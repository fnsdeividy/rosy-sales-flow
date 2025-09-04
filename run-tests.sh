#!/bin/bash

# Script para executar testes automatizados do Rosy Sales Flow
# Autor: Deividy Ferreira

echo "🚀 Iniciando testes automatizados do Rosy Sales Flow"
echo "=================================================="

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para exibir ajuda
show_help() {
    echo "Uso: $0 [OPÇÕES]"
    echo ""
    echo "OPÇÕES:"
    echo "  -h, --help          Exibe esta ajuda"
    echo "  -i, --install       Instala dependências do Puppeteer"
    echo "  -a, --admin         Executa apenas testes de admin"
    echo "  -c, --cashier       Executa apenas testes de caixa"
    echo "  -s, --headless      Executa em modo headless (sem interface)"
    echo "  -f, --full          Executa todos os testes (padrão)"
    echo "  -r, --report        Exibe apenas o relatório do último teste"
    echo ""
    echo "EXEMPLOS:"
    echo "  $0                  # Executa todos os testes"
    echo "  $0 --install        # Instala dependências"
    echo "  $0 --admin          # Testa apenas funcionalidades de admin"
    echo "  $0 --cashier        # Testa apenas funcionalidades de caixa"
    echo "  $0 --headless       # Executa sem interface gráfica"
}

# Função para verificar se o backend está rodando
check_backend() {
    echo -e "${BLUE}🔍 Verificando se o backend está rodando...${NC}"
    
    if curl -s http://localhost:3001/api/v1/products > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend está rodando em http://localhost:3001${NC}"
        return 0
    else
        echo -e "${RED}❌ Backend não está rodando em http://localhost:3001${NC}"
        echo -e "${YELLOW}💡 Execute o backend primeiro:${NC}"
        echo "   cd ../cloro-backend && npm run start:dev"
        return 1
    fi
}

# Função para verificar se o frontend está rodando
check_frontend() {
    echo -e "${BLUE}🔍 Verificando se o frontend está rodando...${NC}"
    
    if curl -s http://localhost:5173 > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Frontend está rodando em http://localhost:5173${NC}"
        return 0
    else
        echo -e "${RED}❌ Frontend não está rodando em http://localhost:5173${NC}"
        echo -e "${YELLOW}💡 Execute o frontend primeiro:${NC}"
        echo "   npm run dev"
        return 1
    fi
}

# Função para instalar dependências
install_dependencies() {
    echo -e "${BLUE}📦 Instalando dependências do Puppeteer...${NC}"
    
    if [ ! -f "package-test.json" ]; then
        echo -e "${RED}❌ Arquivo package-test.json não encontrado${NC}"
        return 1
    fi
    
    # Instalar Puppeteer
    npm install puppeteer --save-dev
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Dependências instaladas com sucesso${NC}"
        return 0
    else
        echo -e "${RED}❌ Erro ao instalar dependências${NC}"
        return 1
    fi
}

# Função para executar testes
run_tests() {
    local test_type="$1"
    local headless="$2"
    
    echo -e "${BLUE}🧪 Executando testes...${NC}"
    
    # Verificar se o arquivo do robô existe
    if [ ! -f "puppeteer-test-robot.cjs" ]; then
        echo -e "${RED}❌ Arquivo puppeteer-test-robot.cjs não encontrado${NC}"
        return 1
    fi
    
    # Executar testes
    case "$test_type" in
        "admin")
            echo -e "${YELLOW}👑 Executando testes de admin...${NC}"
            node puppeteer-test-robot.cjs --admin-only
            ;;
        "cashier")
            echo -e "${YELLOW}🛒 Executando testes de caixa...${NC}"
            node puppeteer-test-robot.cjs --cashier-only
            ;;
        "headless")
            echo -e "${YELLOW}🤖 Executando testes em modo headless...${NC}"
            node puppeteer-test-robot.cjs --headless
            ;;
        *)
            echo -e "${YELLOW}🎯 Executando todos os testes...${NC}"
            node puppeteer-test-robot.cjs
            ;;
    esac
    
    local exit_code=$?
    
    if [ $exit_code -eq 0 ]; then
        echo -e "${GREEN}✅ Testes concluídos com sucesso!${NC}"
    else
        echo -e "${RED}❌ Alguns testes falharam${NC}"
    fi
    
    return $exit_code
}

# Função para exibir relatório
show_report() {
    echo -e "${BLUE}📊 Exibindo relatório do último teste...${NC}"
    
    if [ -f "test-report.json" ]; then
        # Usar jq se disponível, senão usar cat
        if command -v jq > /dev/null 2>&1; then
            jq '.summary' test-report.json
        else
            echo "Resumo do relatório:"
            cat test-report.json | grep -A 10 '"summary"'
        fi
    else
        echo -e "${YELLOW}⚠️  Nenhum relatório encontrado. Execute os testes primeiro.${NC}"
    fi
}

# Função para criar diretório de screenshots
create_screenshots_dir() {
    if [ ! -d "screenshots" ]; then
        mkdir -p screenshots
        echo -e "${GREEN}📁 Diretório de screenshots criado${NC}"
    fi
}

# Função principal
main() {
    local install_deps=false
    local test_type="full"
    local show_report_only=false
    
    # Processar argumentos
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -i|--install)
                install_deps=true
                shift
                ;;
            -a|--admin)
                test_type="admin"
                shift
                ;;
            -c|--cashier)
                test_type="cashier"
                shift
                ;;
            -s|--headless)
                test_type="headless"
                shift
                ;;
            -f|--full)
                test_type="full"
                shift
                ;;
            -r|--report)
                show_report_only=true
                shift
                ;;
            *)
                echo -e "${RED}❌ Opção desconhecida: $1${NC}"
                show_help
                exit 1
                ;;
        esac
    done
    
    # Se apenas exibir relatório
    if [ "$show_report_only" = true ]; then
        show_report
        exit 0
    fi
    
    # Se instalar dependências
    if [ "$install_deps" = true ]; then
        install_dependencies
        exit $?
    fi
    
    # Criar diretório de screenshots
    create_screenshots_dir
    
    # Verificar se os serviços estão rodando
    if ! check_backend; then
        exit 1
    fi
    
    if ! check_frontend; then
        exit 1
    fi
    
    # Executar testes
    run_tests "$test_type"
    local exit_code=$?
    
    # Exibir relatório
    echo ""
    show_report
    
    # Exibir localização dos arquivos
    echo ""
    echo -e "${BLUE}📁 Arquivos gerados:${NC}"
    if [ -f "test-report.json" ]; then
        echo -e "  📄 Relatório: $(pwd)/test-report.json"
    fi
    if [ -d "screenshots" ] && [ "$(ls -A screenshots 2>/dev/null)" ]; then
        echo -e "  📸 Screenshots: $(pwd)/screenshots/"
    fi
    
    exit $exit_code
}

# Executar função principal
main "$@"
