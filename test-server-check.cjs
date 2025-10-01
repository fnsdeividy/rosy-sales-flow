const puppeteer = require('puppeteer');

async function checkServer() {
  console.log('🔍 Verificando se o servidor está acessível...');

  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 10000 });
    console.log('✅ Servidor está rodando e acessível!');
    console.log('🚀 Pronto para executar o teste completo!');

    // Verificar se é a página de login ou dashboard
    const title = await page.title();
    const url = page.url();
    console.log(`📄 Título da página: ${title}`);
    console.log(`🌐 URL atual: ${url}`);

    return true;
  } catch (error) {
    console.error('❌ Servidor não está acessível:', error.message);
    console.log('💡 Certifique-se de que o servidor está rodando com: npm run dev');
    return false;
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  checkServer().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { checkServer };
