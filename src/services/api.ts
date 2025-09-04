import { APP_CONFIG } from '@/config/app.config';
import { authService } from './auth.service';

export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  status: number;
}

export interface ApiError {
  message: string;
  status: number;
  errors?: any[];
}

class ApiService {
  private baseURL: string;
  private timeout: number;
  private isRefreshing: boolean = false;
  private failedQueue: Array<{
    resolve: (token: string) => void;
    reject: (error: any) => void;
  }> = [];

  constructor() {
    console.log('🔧 Debug - APP_CONFIG.API.BASE_URL:', APP_CONFIG.API.BASE_URL);
    console.log('🔧 Debug - import.meta.env.VITE_API_URL:', import.meta.env.VITE_API_URL);
    this.baseURL = APP_CONFIG.API.BASE_URL;
    this.timeout = APP_CONFIG.API.TIMEOUT;
    console.log('🔧 Debug - this.baseURL after assignment:', this.baseURL);
  }

  private processQueue(error: any = null, token: string | null = null) {
    this.failedQueue.forEach(promise => {
      if (error) {
        promise.reject(error);
      } else if (token) {
        promise.resolve(token);
      }
    });

    this.failedQueue = [];
  }

  private async handleTokenRefresh(): Promise<string | null> {
    try {
      if (!this.isRefreshing) {
        this.isRefreshing = true;
        const success = await authService.refreshToken();
        this.isRefreshing = false;

        if (success) {
          const newToken = authService.getToken();
          this.processQueue(null, newToken);
          return newToken;
        } else {
          this.processQueue(new Error('Failed to refresh token'));
          return null;
        }
      }

      // Se já estiver renovando, aguardar na fila
      return new Promise((resolve, reject) => {
        this.failedQueue.push({ resolve, reject });
      });
    } catch (error) {
      this.isRefreshing = false;
      this.processQueue(error);
      throw error;
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retryCount = 0
  ): Promise<ApiResponse<T>> {
    console.log('🔧 Debug - this.baseURL:', this.baseURL);
    console.log('🔧 Debug - endpoint:', endpoint);
    console.log('🔧 Debug - endpoint type:', typeof endpoint);
    console.log('🔧 Debug - endpoint value:', JSON.stringify(endpoint));
    const url = `${this.baseURL}${endpoint}`;
    console.log('🔧 Debug - final URL:', url);

    const defaultHeaders: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Adicionar token de autenticação se existir
    const token = localStorage.getItem(APP_CONFIG.AUTH.TOKEN_KEY);
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    // Log da requisição em modo debug
    if (APP_CONFIG.DEV.LOG_API_CALLS) {
      console.log(`🌐 API Request: ${config.method || 'GET'} ${url}`, {
        headers: config.headers,
        body: config.body,
      });
    }

    try {
      // Criar um controller de timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Tratar erro de autenticação
      if (response.status === 401) {
        // Se não for uma rota de autenticação e o token estiver expirado
        if (!endpoint.includes('/auth') && authService.isTokenExpired()) {
          if (retryCount < APP_CONFIG.API.RETRY_ATTEMPTS) {
            const newToken = await this.handleTokenRefresh();
            if (newToken) {
              // Tentar novamente com o novo token
              return this.request<T>(endpoint, options, retryCount + 1);
            }
          }
          // Se não conseguir renovar o token, fazer logout
          authService.signOut();
          window.location.href = '/login';
          throw new Error('Sessão expirada. Por favor, faça login novamente.');
        }
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        // Log de erro em modo debug
        if (APP_CONFIG.DEV.LOG_API_CALLS) {
          console.error(`❌ API Error: ${response.status} ${url}`, errorData);
        }

        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // Verificar se a resposta tem conteúdo antes de tentar fazer parse JSON
      const contentType = response.headers.get('content-type');
      let data = null;

      if (contentType && contentType.includes('application/json')) {
        const text = await response.text();
        if (text.trim()) {
          data = JSON.parse(text);
        }
      }

      // Log da resposta em modo debug
      if (APP_CONFIG.DEV.LOG_API_CALLS) {
        console.log(`✅ API Response: ${response.status} ${url}`, data);
      }

      return {
        data,
        status: response.status,
      };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout after ${this.timeout}ms`);
      }

      console.error('❌ API request failed:', error);
      throw error;
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Método para verificar se a API está disponível
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000) // 5 segundos timeout
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  }
}

export const apiService = new ApiService();