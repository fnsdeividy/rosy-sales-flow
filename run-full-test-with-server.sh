#!/bin/bash

echo "🚀 === TESTE COMPLETO COM INICIALIZAÇÃO DO SERVIDOR ==="
echo ""

# Função para limpar processos ao sair
cleanup() {
    echo ""
    echo "🧹 Limpando processos..."
    if [ ! -z "$SERVER_PID" ]; then
        kill $SERVER_PID 2>/dev/null
        echo "🛑 Servidor parado"
    fi
    exit 0
}

# Configurar trap para cleanup
trap cleanup SIGINT SIGTERM EXIT

# Verificar se o Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado. Por favor, instale o Node.js primeiro."
    exit 1
fi

# Verificar se o npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ npm não está instalado. Por favor, instale o npm primeiro."
    exit 1
fi

# Instalar dependências se necessário
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm install
fi

# Instalar puppeteer se não estiver instalado
if [ ! -d "node_modules/puppeteer" ]; then
    echo "📦 Instalando Puppeteer..."
    npm install puppeteer
fi

# Criar diretório de screenshots se não existir
mkdir -p screenshots/full-test

echo "🔧 Iniciando servidor de desenvolvimento..."
npm run dev &
SERVER_PID=$!

echo "⏳ Aguardando servidor inicializar..."
sleep 10

# Verificar se o servidor está rodando
echo "🔍 Verificando servidor..."
if node test-server-check.cjs; then
    echo ""
    echo "🧪 Iniciando testes automatizados..."
    echo "📧 Usuário: cassiobrr@gmail.com"
    echo "🔑 Senha: admin123"
    echo ""
    
    # Executar o teste
    node puppeteer-full-platform-test.cjs
    
    echo ""
    echo "✅ Teste completo finalizado!"
    echo "📁 Screenshots disponíveis em: ./screenshots/full-test/"
    echo "📄 Log detalhado em: ./full-platform-test-log.json"
    
    # Mostrar resumo do log se existir
    if [ -f "full-platform-test-log.json" ]; then
        echo ""
        echo "📊 === RESUMO DOS RESULTADOS ==="
        node -e "
            const fs = require('fs');
            try {
                const log = JSON.parse(fs.readFileSync('full-platform-test-log.json', 'utf8'));
                console.log(\`⏱️  Duração: \${new Date(log.endTime) - new Date(log.startTime)}ms\`);
                console.log(\`📈 Total: \${log.totalTests} testes\`);
                console.log(\`✅ Passou: \${log.passedTests}\`);
                console.log(\`❌ Falhou: \${log.failedTests}\`);
                console.log(\`📊 Taxa de sucesso: \${((log.passedTests / log.totalTests) * 100).toFixed(1)}%\`);
            } catch (e) {
                console.log('❌ Erro ao ler log:', e.message);
            }
        "
    fi
else
    echo "❌ Servidor não conseguiu inicializar corretamente"
    exit 1
fi
