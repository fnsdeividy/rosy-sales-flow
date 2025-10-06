import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Eye, EyeOff, ShoppingCart, Sparkles, TrendingUp } from 'lucide-react';

export function Login() {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="min-h-screen flex">
      {/* Left Side - Image/Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative z-10 flex flex-col justify-center items-center p-12 text-white">
          <div className="mb-8">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
              <ShoppingCart className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold mb-2">Produtos de Limpeza</h1>
            <p className="text-xl text-white/90">Sistema de Gestão Completo</p>
          </div>
          
          <div className="space-y-6 text-center">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold">Controle de Vendas</h3>
                <p className="text-white/80 text-sm">Gerencie suas vendas em tempo real</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold">Gestão de Estoque</h3>
                <p className="text-white/80 text-sm">Controle inteligente de produtos</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold">PDV Completo</h3>
                <p className="text-white/80 text-sm">Ponto de venda moderno e eficiente</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-20 right-20 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-white/10 rounded-full blur-xl"></div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Produtos de Limpeza</h1>
            <p className="text-gray-600">Sistema de Gestão</p>
          </div>

          <Card className="border-0 shadow-xl">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="text-2xl font-bold text-center text-gray-900">
                Bem-vindo de volta
              </CardTitle>
              <CardDescription className="text-center text-gray-600">
                Entre com suas credenciais para acessar o sistema
              </CardDescription>
            </CardHeader>
            
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    autoComplete="email"
                    disabled={isLoading}
                    className="h-11 border-gray-300 focus:border-pink-500 focus:ring-pink-500"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Senha
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                      autoComplete="current-password"
                      disabled={isLoading}
                      className="h-11 pr-10 border-gray-300 focus:border-pink-500 focus:ring-pink-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      disabled={isLoading}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="pt-6">
                <Button 
                  type="submit" 
                  className="w-full h-11 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-medium transition-all duration-200 transform hover:scale-[1.02]" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Entrando...</span>
                    </div>
                  ) : (
                    'Entrar'
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
          
          <div className="mt-8 text-center text-sm text-gray-500">
            <p>© 2024 Produtos de Limpeza PDV. Todos os direitos reservados.</p>
          </div>
        </div>
      </div>
    </div>
  );
}