import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';

export function Login() {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(formData.email, formData.password);

      // Aguardar um momento para o contexto ser atualizado
      setTimeout(() => {
        // Tentar obter o role do token JWT
        const authData = localStorage.getItem('auth_token');
        let userRole = 'user'; // default

        if (authData) {
          try {
            // Decodificar o JWT para obter o role
            const tokenPayload = JSON.parse(atob(authData.split('.')[1]));
            userRole = tokenPayload.role || 'user';
          } catch (error) {
            console.warn('Erro ao decodificar token JWT:', error);
          }
        }

        // Redirecionamento baseado no role do usuário
        if (userRole === 'cashier' || userRole === 'caixa' || userRole === 'operador') {
          navigate('/caixa-registradora');
          toast({
            title: 'Login realizado com sucesso!',
            description: 'Redirecionando para a caixa registradora...',
          });
        } else if (userRole === 'admin' || userRole === 'manager' || userRole === 'administrador') {
          navigate('/dashboard');
          toast({
            title: 'Login realizado com sucesso!',
            description: 'Redirecionando para o dashboard...',
          });
        } else {
          // Role 'user' ou outros - vai para dashboard por padrão
          navigate('/dashboard');
          toast({
            title: 'Login realizado com sucesso!',
            description: 'Bem-vindo ao sistema!',
          });
        }
      }, 200);

    } catch (error) {
      let errorMessage = 'Verifique suas credenciais e tente novamente.';

      if (error instanceof Error) {
        // Mensagens de erro específicas
        switch (error.message) {
          case 'Token not found in response':
            errorMessage = 'Erro na resposta do servidor. Tente novamente.';
            break;
          case 'Unable to load user profile':
            errorMessage = 'Não foi possível carregar o perfil do usuário.';
            break;
          case 'Invalid login response':
            errorMessage = 'Resposta inválida do servidor.';
            break;
          case 'Credenciais inválidas':
            errorMessage = 'Email ou senha incorretos.';
            break;
          default:
            if (error.message.includes('Network Error')) {
              errorMessage = 'Erro de conexão. Verifique sua internet.';
            }
        }
      }

      toast({
        variant: 'destructive',
        title: 'Erro ao fazer login',
        description: errorMessage,
      });

      // Log detalhado em desenvolvimento
      if (import.meta.env.DEV) {
        console.error('Login error details:', error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>
            Entre com suas credenciais para acessar o sistema
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                autoComplete="email"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                autoComplete="current-password"
                disabled={isLoading}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}