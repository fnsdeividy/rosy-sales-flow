import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ReportsTab } from '@/components/production/ReportsTab';
import { FinancialTab } from '@/components/production/FinancialTab';
import { useEffect, useState } from 'react';
import { ProductionMetrics, productionOrdersApi } from '@/services/production'; 
import { useToast } from '@/hooks/use-toast'; 
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';
import { safeToFixed } from '@/lib/number-utils';

export default function Financeiro() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<ProductionMetrics | null>(null);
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
  }

  return ( 
    <> 
      <div className="container mx-auto p-6 space-y-6">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1">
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
        
        <Tabs defaultValue="financial" className="space-y-4" data-testid="production-tabs">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="financial">Financeiro</TabsTrigger>
            <TabsTrigger value="reports">Relatórios</TabsTrigger>
          </TabsList>

          <TabsContent value="financial" className="space-y-4">
            <FinancialTab />
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <ReportsTab />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}