import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';

export function RoleBasedRedirect() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Se for admin, vai para dashboard
  if (user?.role === 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // Para outros roles, vai para caixa registradora
  return <Navigate to="/caixa-registradora" replace />;
}
