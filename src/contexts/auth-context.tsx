import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, SignInData, SignUpData, AuthResponse } from '@/services/auth.service';

interface AuthContextType {
  user: AuthResponse['user'] | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (credentials: SignInData) => Promise<void>;
  signUp: (userData: SignUpData) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthResponse['user'] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verificar se há um token válido ao inicializar
    const token = authService.getToken();
    if (token) {
      // Aqui você poderia validar o token com o backend
      // Por enquanto, vamos apenas verificar se existe
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, []);

  const signIn = async (credentials: SignInData) => {
    try {
      const response = await authService.signIn(credentials);
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const signUp = async (userData: SignUpData) => {
    try {
      const response = await authService.signUp(userData);
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const signOut = () => {
    authService.signOut();
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    signIn,
    signUp,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 