import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Calculator, Settings, TrendingUp, DollarSign, Clock, Package, ChevronDown, ChevronUp } from 'lucide-react';
import { CostCalculationService, getFixedCosts } from '@/services/cost-calculation';
import { useToast } from '@/hooks/use-toast';
import { safeToFixed } from '@/lib/number-utils';

interface ProductionCostCalculatorProps {
  productId?: string;
  outputQuantity?: number;
  onCostsCalculated?: (costs: {
    overheadPerUnit: number;
    packagingPerUnit: number;
    totalCost: number;
  }) => void;
}

export function ProductionCostCalculator({
  productId,
  outputQuantity = 1,
  onCostsCalculated
}: ProductionCostCalculatorProps) {
  const [productionParams, setProductionParams] = useState({
    estimatedProductionHours: '8',
    estimatedUnitsPerHour: '10',
    packagingPercentage: '5',
    targetMargin: '30'
  });

  const [calculations, setCalculations] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isParamsOpen, setIsParamsOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (productId && outputQuantity > 0) {
      calculateCosts();
    }
  }, [productId, outputQuantity]);

  const calculateCosts = async () => {
    if (!productId) return;

    setLoading(true);
    try {
      const fixedCosts = getFixedCosts();

      const costs = await CostCalculationService.calculateProductionCosts(
        productId,
        outputQuantity,
        fixedCosts,
        {
          estimatedProductionHours: parseFloat(productionParams.estimatedProductionHours),
          estimatedUnitsPerHour: parseFloat(productionParams.estimatedUnitsPerHour),
          packagingPercentage: parseFloat(productionParams.packagingPercentage)
        }
      );

      // Calcular sugestão de preço
      const pricing = CostCalculationService.suggestPricing(
        costs.packaging.materialsCost,
        costs.totalOverheadCost,
        costs.totalPackagingCost,
        parseFloat(productionParams.targetMargin)
      );

      setCalculations({ ...costs, pricing });

      // Notificar componente pai
      if (onCostsCalculated) {
        onCostsCalculated({
          overheadPerUnit: costs.overhead.overheadPerUnit,
          packagingPerUnit: costs.packaging.packagingCostPerUnit,
          totalCost: pricing.totalCost
        });
      }

    } catch (error) {
      console.error('Erro ao calcular custos:', error);

      // Se o erro for devido à falta de receita, mostrar mensagem mais amigável
      if (error.message?.includes('No recipe found') || error.message?.includes('recipe')) {
        toast({
          title: 'Receita necessária',
          description: 'Este produto precisa de uma receita para calcular custos automaticamente.',
          variant: 'default',
        });
      } else {
        toast({
          title: 'Erro',
          description: 'Erro ao calcular custos de produção',
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleParamChange = (field: string, value: string) => {
    setProductionParams(prev => ({ ...prev, [field]: value }));
  };

  const capacityEstimate = CostCalculationService.estimateProductionCapacity({
    averageProductionTime: 60 / parseFloat(productionParams.estimatedUnitsPerHour),
    dailyWorkingHours: parseFloat(productionParams.estimatedProductionHours)
  });

  return (
    <div className="space-y-4">
      {/* Parâmetros de Produção - Collapsible */}
      <Collapsible open={isParamsOpen} onOpenChange={setIsParamsOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-gray-50">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Parâmetros de Produção
                </div>
                {isParamsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </CardTitle>
              <CardDescription>
                Configure os parâmetros para cálculo automático de custos
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="productionHours">Horas de Produção/Dia</Label>
                  <Input
                    id="productionHours"
                    type="number"
                    step="0.5"
                    min="1"
                    max="24"
                    value={productionParams.estimatedProductionHours}
                    onChange={(e) => handleParamChange('estimatedProductionHours', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="unitsPerHour">Unidades/Hora</Label>
                  <Input
                    id="unitsPerHour"
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={productionParams.estimatedUnitsPerHour}
                    onChange={(e) => handleParamChange('estimatedUnitsPerHour', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="packagingPercentage">% Embalagem sobre Materiais</Label>
                  <Input
                    id="packagingPercentage"
                    type="number"
                    step="0.1"
                    min="0"
                    max="50"
                    value={productionParams.packagingPercentage}
                    onChange={(e) => handleParamChange('packagingPercentage', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="targetMargin">Margem de Lucro (%)</Label>
                  <Input
                    id="targetMargin"
                    type="number"
                    step="1"
                    min="0"
                    value={productionParams.targetMargin}
                    onChange={(e) => handleParamChange('targetMargin', e.target.value)}
                  />
                </div>
              </div>

              <Button onClick={calculateCosts} disabled={loading || !productId} className="w-full">
                <Calculator className="h-4 w-4 mr-2" />
                {loading ? 'Calculando...' : 'Recalcular Custos'}
              </Button>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Capacidade de Produção */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Capacidade de Produção
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {safeToFixed(capacityEstimate.unitsPerHour, 1)}
              </div>
              <div className="text-sm text-muted-foreground">unidades/hora</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {safeToFixed(capacityEstimate.unitsPerDay, 0)}
              </div>
              <div className="text-sm text-muted-foreground">unidades/dia</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {safeToFixed(capacityEstimate.minutesPerUnit, 1)}
              </div>
              <div className="text-sm text-muted-foreground">min/unidade</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {capacityEstimate.hoursPerDay}
              </div>
              <div className="text-sm text-muted-foreground">horas/dia</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resultados dos Cálculos */}
      {calculations && (
        <Tabs defaultValue="costs" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="costs">💰 Custos Calculados</TabsTrigger>
            <TabsTrigger value="breakdown">📊 Breakdown</TabsTrigger>
            <TabsTrigger value="pricing">💵 Precificação</TabsTrigger>
          </TabsList>

          <TabsContent value="costs" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Custos Calculados
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      R$ {safeToFixed(calculations.overhead.overheadPerUnit, 4)}
                    </div>
                    <div className="text-sm text-muted-foreground">Overhead/Unidade</div>
                    <div className="text-xs text-blue-600 mt-1">
                      Baseado em R$ {safeToFixed(calculations.overhead.totalDailyFixedCosts, 2)}/dia
                    </div>
                  </div>

                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      R$ {safeToFixed(calculations.packaging.packagingCostPerUnit, 4)}
                    </div>
                    <div className="text-sm text-muted-foreground">Embalagem/Unidade</div>
                    <div className="text-xs text-green-600 mt-1">
                      {calculations.packaging.packagingPercentage}% dos materiais
                    </div>
                  </div>

                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      R$ {safeToFixed(calculations.totalAdditionalCosts / outputQuantity, 4)}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Adicional/Unidade</div>
                    <div className="text-xs text-purple-600 mt-1">
                      Overhead + Embalagem
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="breakdown" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Breakdown de Custos Fixos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Total Mensal:</span>
                    <span className="font-medium">R$ {safeToFixed(calculations.overhead.totalMonthlyFixedCosts, 2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Total Diário:</span>
                    <span className="font-medium">R$ {safeToFixed(calculations.overhead.totalDailyFixedCosts, 2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Total por Hora:</span>
                    <span className="font-medium">R$ {safeToFixed(calculations.overhead.totalHourlyFixedCosts, 2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center font-semibold">
                    <span>Overhead por Unidade:</span>
                    <span className="text-blue-600">R$ {safeToFixed(calculations.overhead.overheadPerUnit, 4)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pricing" className="space-y-4">
            {calculations.pricing && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Sugestão de Preço
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-red-50 rounded-lg">
                        <div className="text-2xl font-bold text-red-600">
                          R$ {safeToFixed(calculations.pricing.totalCost, 2)}
                        </div>
                        <div className="text-sm text-muted-foreground">Custo Total</div>
                      </div>

                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">
                          R$ {safeToFixed(calculations.pricing.suggestedPrice, 2)}
                        </div>
                        <div className="text-sm text-muted-foreground">Preço Sugerido</div>
                      </div>

                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">
                          R$ {safeToFixed(calculations.pricing.profitPerUnit, 2)}
                        </div>
                        <div className="text-sm text-muted-foreground">Lucro/Unidade</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Composição do Custo:</h4>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-blue-50">
                            {safeToFixed(calculations.pricing.costPercentages.materials, 1)}%
                          </Badge>
                          <span className="text-sm">Materiais</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-green-50">
                            {safeToFixed(calculations.pricing.costPercentages.overhead, 1)}%
                          </Badge>
                          <span className="text-sm">Overhead</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-purple-50">
                            {safeToFixed(calculations.pricing.costPercentages.packaging, 1)}%
                          </Badge>
                          <span className="text-sm">Embalagem</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}