// Função para obter URL da API de forma segura
const getApiUrl = (): string => {
  // TEMPORÁRIO: Forçar localhost para debug
  const debugUrl = 'http://localhost:3001';
  console.log('🔧 DEBUG: Usando URL hardcoded:', debugUrl);
  return debugUrl;

  // Código original comentado para debug
  /*
  const envUrl = import.meta.env.VITE_API_URL;
  const fallbackUrl = 'https://cloro-pdv-back.onrender.com';

  console.log('🔍 Debug - VITE_API_URL:', envUrl);
  console.log('🔍 Debug - typeof VITE_API_URL:', typeof envUrl);
  console.log('🔍 Debug - import.meta.env:', import.meta.env);

  // Verificar se a URL do environment está definida e é válida
  if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '' && envUrl !== 'undefined') {
    console.log('✅ Usando URL do environment:', envUrl.trim());
    return envUrl.trim();
  }

  console.warn('⚠️ VITE_API_URL não definida ou inválida, usando URL padrão:', fallbackUrl);
  console.warn('⚠️ Valor recebido:', envUrl);
  return fallbackUrl;
  */
};

export const APP_CONFIG = {
  // Configurações da aplicação
  APP_NAME: 'Produtos de Limpeza PDV',
  APP_VERSION: '1.0.0',

  // Configurações da API
  API: {
    BASE_URL: getApiUrl(),
    TIMEOUT: 10000, // 10 segundos
    RETRY_ATTEMPTS: 3,
  },

  // Configurações de autenticação
  AUTH: {
    TOKEN_KEY: 'auth_token',
    REFRESH_TOKEN_KEY: 'refresh_token',
    TOKEN_EXPIRY: 24 * 60 * 60 * 1000, // 24 horas em ms
  },

  // Configurações de paginação
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100,
  },

  // Configurações de cache
  CACHE: {
    DEFAULT_TTL: 5 * 60 * 1000, // 5 minutos em ms
    PRODUCTS_TTL: 10 * 60 * 1000, // 10 minutos em ms
    STOCK_TTL: 2 * 60 * 1000, // 2 minutos em ms
  },

  // Configurações de notificações
  NOTIFICATIONS: {
    AUTO_HIDE_DURATION: 5000, // 5 segundos
    MAX_NOTIFICATIONS: 5,
  },

  // Configurações de desenvolvimento
  DEV: {
    DEBUG_MODE: import.meta.env.VITE_DEV_MODE === 'true',
    LOG_API_CALLS: import.meta.env.VITE_DEV_MODE === 'true',
    MOCK_DATA: import.meta.env.VITE_DEV_MODE === 'true',
  },
};

// Validação das configurações
export const validateConfig = () => {
  const requiredEnvVars = ['VITE_API_URL'];
  const missingVars = requiredEnvVars.filter(varName => !import.meta.env[varName]);

  if (missingVars.length > 0) {
    console.warn(`⚠️ Variáveis de ambiente ausentes: ${missingVars.join(', ')}`);
    console.warn('📝 Usando valores padrão');
  }

  return {
    isValid: true,
    warnings: missingVars.length > 0 ? missingVars : [],
  };
};

// Configuração de desenvolvimento
if (APP_CONFIG.DEV.DEBUG_MODE) {
  console.log('🔧 Configurações da aplicação:', APP_CONFIG);
  validateConfig();
} 