import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '@/services/api';
import { APP_CONFIG } from '@/config/app.config';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const token = localStorage.getItem(APP_CONFIG.AUTH.TOKEN_KEY);
      if (!token) {
        setIsLoading(false);
        return;
      }

      // Fetch profile from backend to validate token and get role
      const profile = await apiService.get<{ id: string; email: string; name: string; role: string; roles?: string[] }>(
        '/api/v1/auth/me'
      );

      if (profile?.data) {
        const authenticatedUser: User = {
          id: profile.data.id,
          email: profile.data.email,
          name: profile.data.name,
          role: profile.data.role,
        };
        setUser(authenticatedUser);
      } else {
        localStorage.removeItem(APP_CONFIG.AUTH.TOKEN_KEY);
        setUser(null);
      }
    } catch (error) {
      console.error('Error checking auth:', error);
      localStorage.removeItem(APP_CONFIG.AUTH.TOKEN_KEY);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string) {
    try {
      // Call backend login
      const loginResp = await apiService.post<{ user: any; token: string }>(
        '/api/v1/auth/login',
        { email, password }
      );

      if (!loginResp?.data) {
        throw new Error('Invalid login response');
      }

      const { token, user: userData } = loginResp.data;

      if (!token) {
        throw new Error('Token not found in response');
      }

      localStorage.setItem(APP_CONFIG.AUTH.TOKEN_KEY, token);

      // Se o usuário já veio na resposta do login, use-o
      if (userData?.id && userData?.email && userData?.name && userData?.role) {
        const authenticatedUser: User = {
          id: userData.id,
          email: userData.email,
          name: userData.name,
          role: userData.role,
        };
        setUser(authenticatedUser);
        return;
      }

      // Se não, busque o perfil
      const profile = await apiService.get<{ id: string; email: string; name: string; role: string }>(
        '/api/v1/auth/me'
      );

      if (!profile?.data) {
        throw new Error('Unable to load user profile');
      }

      const authenticatedUser: User = {
        id: profile.data.id,
        email: profile.data.email,
        name: profile.data.name,
        role: profile.data.role,
      };

      setUser(authenticatedUser);
    } catch (error) {
      console.error('Login error:', error);
      localStorage.removeItem(APP_CONFIG.AUTH.TOKEN_KEY);
      setUser(null);
      throw error;
    }
  }

  function logout() {
    localStorage.removeItem(APP_CONFIG.AUTH.TOKEN_KEY);
    setUser(null);
  }

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}