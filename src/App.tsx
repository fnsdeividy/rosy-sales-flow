import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/contexts/auth-context';
import { PrivateRoute } from '@/components/layout/PrivateRoute';
import { PublicRoute } from '@/components/layout/PublicRoute';
import { RoleRoute } from '@/components/layout/RoleRoute';
import { RoleBasedRedirect } from '@/components/layout/RoleBasedRedirect';
import { AppLayout } from '@/components/layout/AppLayout';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { Vendas } from '@/pages/Vendas';
import Clientes from '@/pages/Clientes';
import Produtos from '@/pages/Produtos';
import Estoque from '@/pages/Estoque';
import Caixa from '@/pages/Caixa';
import CaixaRegistradora from '@/pages/CaixaRegistradora';
import NotasFiscais from '@/pages/NotasFiscais';
import Usuarios from '@/pages/Usuarios';
import Lojas from '@/pages/Lojas';
import Configuracoes from '@/pages/Configuracoes';
import Financeiro from '@/pages/Financeiro';
import Producao from '@/pages/Producao';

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
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <Dashboard />
                  </AppLayout>
                </RoleRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/vendas"
            element={
              <PrivateRoute>
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <Vendas />
                  </AppLayout>
                </RoleRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/clientes"
            element={
              <PrivateRoute>
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <Clientes />
                  </AppLayout>
                </RoleRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/produtos"
            element={
              <PrivateRoute>
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <Produtos />
                  </AppLayout>
                </RoleRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/estoque"
            element={
              <PrivateRoute>
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <Estoque />
                  </AppLayout>
                </RoleRoute>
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
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <NotasFiscais />
                  </AppLayout>
                </RoleRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/usuarios"
            element={
              <PrivateRoute>
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <Usuarios />
                  </AppLayout>
                </RoleRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/lojas"
            element={
              <PrivateRoute>
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <Lojas />
                  </AppLayout>
                </RoleRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/configuracoes"
            element={
              <PrivateRoute>
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <Configuracoes />
                  </AppLayout>
                </RoleRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/producao"
            element={
              <PrivateRoute>
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <Producao />
                  </AppLayout>
                </RoleRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/financeiro"
            element={
              <PrivateRoute>
                <RoleRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <Financeiro />
                  </AppLayout>
                </RoleRoute>
              </PrivateRoute>
            }
          />

          {/* Redirecionamentos */}
          <Route path="/" element={<RoleBasedRedirect />} />
          <Route path="*" element={<RoleBasedRedirect />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </Router>
  );
}

export default App;