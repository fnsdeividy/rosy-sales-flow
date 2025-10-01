import { useState, useEffect } from 'react';
import { Users, UserPlus, TrendingUp, UserCheck, DollarSign } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CustomerList } from '@/components/customers/CustomerList';
import { customersService, CustomerStatistics } from '@/services/customers.service';
import { useToast } from '@/hooks/use-toast';
import { safeToFixed } from '@/lib/number-utils';

export default function Clientes() {
  const [statistics, setStatistics] = useState<CustomerStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      const response = await customersService.getStatistics();
      setStatistics(response.data);
    } catch (error) {
      console.error('Error loading customer statistics:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao carregar estatísticas de clientes',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground">
            Gestão completa de clientes e relacionamento
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Clientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : statistics?.totalCustomers || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {loading ? '...' : `${statistics?.newCustomersThisMonth || 0} novos este mês`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clientes Ativos</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : statistics?.activeCustomers || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {loading && statistics ?
                `${((statistics.activeCustomers / statistics.totalCustomers) * 100).toFixed(1)}% do total` :
                '...'
              }
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : `R$ ${safeToFixed(statistics?.averageOrderValue || 0, 2)}`}
            </div>
            <p className="text-xs text-muted-foreground">
              Por pedido
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faturamento Total</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : `R$ ${safeToFixed(statistics?.totalRevenue || 0, 2)}`}
            </div>
            <p className="text-xs text-muted-foreground">
              Todos os tempos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">Lista de Clientes</TabsTrigger>
          <TabsTrigger value="analytics">Análises</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Clientes Cadastrados</CardTitle>
              <CardDescription>
                Gerencie todos os clientes do sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CustomerList />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Clientes por Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Ativos</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{
                            width: statistics ?
                              `${(statistics.activeCustomers / statistics.totalCustomers) * 100}%` :
                              '0%'
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">
                        {statistics?.activeCustomers || 0}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm">Inativos</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-red-600 h-2 rounded-full"
                          style={{
                            width: statistics ?
                              `${((statistics.totalCustomers - statistics.activeCustomers) / statistics.totalCustomers) * 100}%` :
                              '0%'
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">
                        {statistics ? statistics.totalCustomers - statistics.activeCustomers : 0}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Crescimento Mensal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      +{statistics?.newCustomersThisMonth || 0}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Novos clientes este mês
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {statistics?.customersWithOrders || 0}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Clientes com pedidos
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Resumo Financeiro</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      R$ {safeToFixed(statistics?.totalRevenue || 0, 2)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Faturamento Total
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      R$ {safeToFixed(statistics?.averageOrderValue || 0, 2)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Ticket Médio
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      R$ {safeToFixed(statistics?.averageCustomerValue || 0, 2)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Valor Médio por Cliente
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
