import { useState, useEffect } from 'react';
import { Plus, Package, Factory, BarChart3, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MaterialsTab } from '@/components/production/MaterialsTab';
import { RecipesManagement } from '@/components/production/RecipesManagement';
import { ProductionOrdersTab } from '@/components/production/ProductionOrdersTab';
import { ReportsTab } from '@/components/production/ReportsTab';
import { RecipeCalculator } from '@/components/production/RecipeCalculator';
import { FinancialTab } from '@/components/production/FinancialTab';
import { productionOrdersApi, ProductionMetrics } from '@/services/production';
import { useToast } from '@/hooks/use-toast';
import { safeToFixed } from '@/lib/number-utils';

export default function Producao() {
  const [metrics, setMetrics] = useState<ProductionMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const response = await productionOrdersApi.getMetrics();
      setMetrics(response.data);
    } catch (error) {
      console.error('Error loading production metrics:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao carregar métricas de produção',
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
          <h1 className="text-3xl font-bold tracking-tight">Produção</h1>
          <p className="text-muted-foreground">
            Gestão completa de produção e apuração de custos
          </p>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ordens Totais</CardTitle>
            <Factory className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : metrics?.totalOrders || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {loading ? '...' : `${metrics?.monthlyOrders || 0} este mês`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Em Produção</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : metrics?.inProgressOrders || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Ordens ativas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Finalizadas</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : metrics?.finishedOrders || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Total concluído
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Custo Médio</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : `R$ ${safeToFixed(metrics?.avgCostPerUnit || 0, 2)}`}
            </div>
            <p className="text-xs text-muted-foreground">
              Por unidade
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="calculator" className="space-y-4" data-testid="production-tabs">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="calculator">Calculadora</TabsTrigger>
          <TabsTrigger value="materials">Matérias-Primas</TabsTrigger>
          <TabsTrigger value="recipes">Receitas</TabsTrigger>
          <TabsTrigger value="orders">Ordens</TabsTrigger>
          <TabsTrigger value="financial">Financeiro</TabsTrigger>
          <TabsTrigger value="reports">Relatórios</TabsTrigger>
        </TabsList>

        <TabsContent value="calculator" className="space-y-4">
          <RecipeCalculator />
        </TabsContent>

        <TabsContent value="materials" className="space-y-4">
          <MaterialsTab />
        </TabsContent>

        <TabsContent value="recipes" className="space-y-4">
          <RecipesManagement />
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <ProductionOrdersTab onOrderUpdate={loadMetrics} />
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <FinancialTab />
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <ReportsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
