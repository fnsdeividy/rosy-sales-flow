export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  ENDPOINTS: {
    AUTH: {
      SIGNIN: '/api/v1/auth/login',
      SIGNUP: '/api/v1/auth/signup',
      REFRESH: '/api/v1/auth/refresh',
      ME: '/api/v1/auth/me',
    },
    USERS: '/api/v1/users',
    STORES: '/api/v1/stores',
    PRODUCTS: '/api/v1/products',
    CUSTOMERS: '/api/v1/customers',
    ORDERS: '/api/v1/orders',
    INVOICES: '/api/v1/invoices',
    STOCK: '/api/v1/stock',
    DASHBOARD: '/api/v1/dashboard',
  },
};

export const getApiUrl = (endpoint: string) => `${API_CONFIG.BASE_URL}${endpoint}`; 