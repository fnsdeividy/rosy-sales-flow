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
    this.baseURL = APP_CONFIG.API.BASE_URL;
    this.timeout = APP_CONFIG.API.TIMEOUT;

    // Verificação de segurança para garantir que a URL base seja válida
    if (!this.baseURL || this.baseURL === 'undefined' || this.baseURL.trim() === '') {
      console.error('❌ URL base da API inválida:', this.baseURL);
      this.baseURL = 'https://cloro-pdv-back.onrender.com';
      console.warn('⚠️ Usando URL padrão:', this.baseURL);
    }

    // Log da configuração em modo debug
    if (APP_CONFIG.DEV.DEBUG_MODE) {
      console.log('🔧 ApiService configurado com URL:', this.baseURL);
    }
  }

  getBaseUrl(): string {
    return this.baseURL;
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
    // Validar endpoint antes de construir a URL
    if (!endpoint || endpoint === 'undefined' || typeof endpoint !== 'string') {
      console.error('❌ Endpoint inválido:', endpoint);
      throw new Error(`Endpoint inválido: ${endpoint}`);
    }

    const url = `${this.baseURL}${endpoint}`;
    const maxRetries = 3;
    const retryDelay = Math.min(1000 * Math.pow(2, retryCount), 5000); // Exponential backoff

    // Debug da URL construída (apenas se houver problema)
    if (this.baseURL.includes('undefined') || url.includes('undefined')) {
      console.error('❌ URL com undefined detectada!');
      console.error('🌐 Debug - baseURL:', this.baseURL);
      console.error('🌐 Debug - endpoint:', endpoint);
      console.error('🌐 Debug - URL final:', url);
      throw new Error(`URL malformada detectada: ${url}`);
    }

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
        retryCount,
      });
    }

    try {
      // Verificar conectividade básica
      if (!navigator.onLine) {
        throw new Error('Sem conexão com a internet. Verifique sua conexão e tente novamente.');
      }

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
      // Log de erro em modo debug
      if (APP_CONFIG.DEV.LOG_API_CALLS) {
        console.error(`❌ API request failed: ${error}`, { retryCount, maxRetries });
      }

      // Determinar se o erro é recuperável
      const isRetryableError = this.isRetryableError(error);

      if (isRetryableError && retryCount < maxRetries) {
        console.log(`🔄 Retrying request (${retryCount + 1}/${maxRetries}) in ${retryDelay}ms...`);

        // Aguardar antes de tentar novamente
        await new Promise(resolve => setTimeout(resolve, retryDelay));

        return this.request<T>(endpoint, options, retryCount + 1);
      }

      // Melhorar mensagem de erro para o usuário
      const userFriendlyError = this.getUserFriendlyError(error);
      throw new Error(userFriendlyError);
    }
  }

  private isRetryableError(error: any): boolean {
    if (error instanceof Error) {
      // Erros de rede que podem ser temporários
      if (error.name === 'AbortError') return true;
      if (error.message.includes('Failed to fetch')) return true;
      if (error.message.includes('Network request failed')) return true;
      if (error.message.includes('timeout')) return true;
      if (error.message.includes('ECONNRESET')) return true;
      if (error.message.includes('ENOTFOUND')) return true;
    }

    // Códigos de status HTTP que podem ser temporários
    if (error.status >= 500 && error.status < 600) return true; // Server errors
    if (error.status === 408) return true; // Request timeout
    if (error.status === 429) return true; // Too many requests
    if (error.status === 502) return true; // Bad gateway
    if (error.status === 503) return true; // Service unavailable
    if (error.status === 504) return true; // Gateway timeout

    return false;
  }

  private getUserFriendlyError(error: any): string {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return `Tempo limite da requisição excedido (${this.timeout}ms). Verifique sua conexão.`;
      }

      if (error.message.includes('Failed to fetch')) {
        return 'Erro de conexão. Verifique sua internet e tente novamente.';
      }

      if (error.message.includes('Network request failed')) {
        return 'Falha na rede. Verifique sua conexão com a internet.';
      }

      if (error.message.includes('timeout')) {
        return 'Tempo limite excedido. O servidor pode estar sobrecarregado.';
      }

      if (error.message.includes('Sem conexão com a internet')) {
        return error.message;
      }
    }

    // Erros HTTP específicos
    if (error.status === 500) {
      return 'Erro interno do servidor. Tente novamente em alguns minutos.';
    }

    if (error.status === 502 || error.status === 503 || error.status === 504) {
      return 'Servidor temporariamente indisponível. Tente novamente em alguns minutos.';
    }

    if (error.status === 429) {
      return 'Muitas requisições. Aguarde um momento antes de tentar novamente.';
    }

    // Retornar mensagem original se não conseguir melhorar
    return error.message || 'Erro desconhecido na comunicação com o servidor.';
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