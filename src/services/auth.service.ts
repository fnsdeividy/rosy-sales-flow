import { apiService } from './api';
import { APP_CONFIG } from '@/config/app.config';

export interface SignInData {
  email: string;
  password: string;
}

export interface SignUpData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    name: string;
    email: string;
  };
  token: string;
}

export class AuthService {
  async signIn(credentials: SignInData): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>('/api/v1/auth/login', credentials);

    if (response.data?.token) {
      // Salvar token no localStorage
      localStorage.setItem(APP_CONFIG.AUTH.TOKEN_KEY, response.data.token);
    }

    return response.data;
  }

  async signUp(userData: SignUpData): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>('/api/v1/auth/register', userData);

    if (response.data?.token) {
      // Salvar token no localStorage
      localStorage.setItem(APP_CONFIG.AUTH.TOKEN_KEY, response.data.token);
    }

    return response.data;
  }

  signOut(): void {
    localStorage.removeItem(APP_CONFIG.AUTH.TOKEN_KEY);
    localStorage.removeItem(APP_CONFIG.AUTH.REFRESH_TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // Verificar se o token está expirado
    return !this.isTokenExpired();
  }

  getToken(): string | null {
    return localStorage.getItem(APP_CONFIG.AUTH.TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(APP_CONFIG.AUTH.REFRESH_TOKEN_KEY);
  }

  // Verificar se o token está expirado
  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp * 1000; // Converter para milissegundos
      return Date.now() >= expiry;
    } catch (error) {
      console.error('Erro ao verificar expiração do token:', error);
      return true;
    }
  }

  // Renovar token
  async refreshToken(): Promise<boolean> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return false;

    try {
      const response = await apiService.post<AuthResponse>('/auth/refresh', {
        refreshToken,
      });

      if (response.data?.token) {
        localStorage.setItem(APP_CONFIG.AUTH.TOKEN_KEY, response.data.token);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro ao renovar token:', error);
      this.signOut();
      return false;
    }
  }

  // Verificar status da autenticação
  async checkAuthStatus(): Promise<boolean> {
    try {
      const response = await apiService.get('/auth/status');
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }
}

export const authService = new AuthService();