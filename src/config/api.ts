export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  ENDPOINTS: {
    AUTH: {
      SIGNIN: '/auth/signin',
      SIGNUP: '/auth/signup',
      REFRESH: '/auth/refresh',
    },
    USERS: '/users',
    STORES: '/stores',
    PRODUCTS: '/products',
    CUSTOMERS: '/customers',
    ORDERS: '/orders',
    INVOICES: '/invoices',
    STOCK: '/stock',
    DASHBOARD: '/dashboard',
  },
};

export const getApiUrl = (endpoint: string) => `${API_CONFIG.BASE_URL}${endpoint}`; 