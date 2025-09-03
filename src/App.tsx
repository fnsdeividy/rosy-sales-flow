import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/contexts/auth-context';
import { PrivateRoute } from '@/components/layout/PrivateRoute';
import { PublicRoute } from '@/components/layout/PublicRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { Vendas } from '@/pages/Vendas';
import Produtos from '@/pages/Produtos';
import Estoque from '@/pages/Estoque';
import Caixa from '@/pages/Caixa';
import CaixaRegistradora from '@/pages/CaixaRegistradora';
import NotasFiscais from '@/pages/NotasFiscais';
import Usuarios from '@/pages/Usuarios';
import Lojas from '@/pages/Lojas';
import Configuracoes from '@/pages/Configuracoes';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Rotas Públicas */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          {/* Rotas Privadas */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Dashboard />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/vendas"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Vendas />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/produtos"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Produtos />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/estoque"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Estoque />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/caixa"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Caixa />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/caixa-registradora"
            element={
              <PrivateRoute>
                <CaixaRegistradora />
              </PrivateRoute>
            }
          />
          <Route
            path="/notas-fiscais"
            element={
              <PrivateRoute>
                <AppLayout>
                  <NotasFiscais />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/usuarios"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Usuarios />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/lojas"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Lojas />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/configuracoes"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Configuracoes />
                </AppLayout>
              </PrivateRoute>
            }
          />

          {/* Redirecionamentos */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </Router>
  );
}

export default App;