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
    const response = await apiService.post<AuthResponse>('/auth/signin', credentials);

    // Salvar token no localStorage
    localStorage.setItem(APP_CONFIG.AUTH.TOKEN_KEY, response.data.token);

    return response.data;
  }

  async signUp(userData: SignUpData): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>('/auth/signup', userData);

    // Salvar token no localStorage
    localStorage.setItem(APP_CONFIG.AUTH.TOKEN_KEY, response.data.token);

    return response.data;
  }

  signOut(): void {
    localStorage.removeItem(APP_CONFIG.AUTH.TOKEN_KEY);
    localStorage.removeItem(APP_CONFIG.AUTH.REFRESH_TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(APP_CONFIG.AUTH.TOKEN_KEY);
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

      localStorage.setItem(APP_CONFIG.AUTH.TOKEN_KEY, response.data.token);
      return true;
    } catch (error) {
      this.signOut();
      return false;
    }
  }
}

export const authService = new AuthService(); 