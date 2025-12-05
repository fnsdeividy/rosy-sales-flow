import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Calculator, TrendingUp, DollarSign } from 'lucide-react';
import { useProducts } from '@/hooks/use-products';
import { useUnits } from '@/hooks/use-units';
import { materialsApi, Material, Unit } from '@/services/production';
import { useToast } from '@/hooks/use-toast';
import { safeToFixed } from '@/lib/number-utils';
import { filterValidUUIDs } from '@/lib/uuid-utils';

interface RecipeIngredient {
  materialId: string;
  materialName: string;
  quantity: number;
  unit: Unit;
  unitCost: number;
  totalCost: number;
  proportion: number; // Proporção em relação ao total
}

interface RecipeCalculation {
  ingredients: RecipeIngredient[];
  totalQuantity: number;
  totalCost: number;
  unitCost: number;
  outputQuantity: number;
  outputUnit: string;
  overheadCost: number;
  packagingCost: number;
  finalUnitCost: number;
  suggestedPrice: number;
  profitMargin: number;
}

export function RecipeCalculator() {
  const [selectedProduct, setSelectedProduct] = useState('');
  const [outputQuantity, setOutputQuantity] = useState('1');
  const [outputUnit, setOutputUnit] = useState<string>('');
  const [overheadCost, setOverheadCost] = useState('2.50');
  const [packagingCost, setPackagingCost] = useState('0.15');
  const [profitMargin, setProfitMargin] = useState('30');

  const [materials, setMaterials] = useState<Material[]>([]);
  const [calculation, setCalculation] = useState<RecipeCalculation | null>(null);
  const [loading, setLoading] = useState(false);

  const { products } = useProducts();
  const { activeUnits } = useUnits();
  const { toast } = useToast();

  const validProducts = filterValidUUIDs(products);

  // Definir unidade padrão quando unidades carregarem
  useEffect(() => {
    if (activeUnits.length > 0 && !outputUnit) {
      const defaultUnit = activeUnits.find(u => u.code === 'L') || activeUnits[0];
      setOutputUnit(defaultUnit.code);
    }
  }, [activeUnits]);

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    try {
      const response = await materialsApi.getAllMaterials();
      setMaterials(response.data);
    } catch (error) {
      console.error('Error loading materials:', error);
    }
  };

  const calculateRecipe = async () => {
    if (!selectedProduct) {
      toast({
        title: 'Erro',
        description: 'Selecione um produto',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      // Buscar receita do produto
      const bomResponse = await materialsApi.getProductBom(selectedProduct);
      const bomItems = bomResponse.data || [];

      if (bomItems.length === 0) {
        toast({
          title: 'Aviso',
          description: 'Este produto não possui receita cadastrada',
          variant: 'destructive',
        });
        return;
      }

      const outputQty = parseFloat(outputQuantity);
      const overhead = parseFloat(overheadCost);
      const packaging = parseFloat(packagingCost);
      const margin = parseFloat(profitMargin);

      // Calcular ingredientes
      const ingredients: RecipeIngredient[] = [];
      let totalQuantity = 0;
      let totalCost = 0;

      for (const bomItem of bomItems) {
        const material = materials.find(m => m.id === bomItem.materialId);
        if (!material) continue;

        // Buscar custo atual do material (último lote)
        let unitCost = 0;
        try {
          const batchesResponse = await materialsApi.getMaterialBatches(material.id);
          const batches = batchesResponse.data || [];
          if (batches.length > 0) {
            // Usar o custo do lote mais recente
            const latestBatch = batches.sort((a, b) =>
              new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
            )[0];
            unitCost = latestBatch.unitCost;
          }
        } catch (error) {
          console.warn(`Erro ao buscar lotes do material ${material.name}`);
        }

        const quantity = bomItem.qty * outputQty;
        const cost = quantity * unitCost;

        totalQuantity += quantity;
        totalCost += cost;

        ingredients.push({
          materialId: bomItem.materialId,
          materialName: material.name,
          quantity: quantity,
          unit: bomItem.unit,
          unitCost: unitCost,
          totalCost: cost,
          proportion: 0 // Será calculado depois
        });
      }

      // Calcular proporções
      ingredients.forEach(ingredient => {
        ingredient.proportion = totalQuantity > 0 ? (ingredient.quantity / totalQuantity) * 100 : 0;
      });

      // Calcular custos finais
      const unitCost = totalCost / outputQty;
      const overheadPerUnit = overhead;
      const packagingPerUnit = packaging;
      const finalUnitCost = unitCost + overheadPerUnit + packagingPerUnit;
      const suggestedPrice = finalUnitCost * (1 + margin / 100);

      const calculationResult: RecipeCalculation = {
        ingredients,
        totalQuantity,
        totalCost,
        unitCost,
        outputQuantity: outputQty,
        outputUnit,
        overheadCost: overhead,
        packagingCost: packaging,
        finalUnitCost,
        suggestedPrice,
        profitMargin: margin
      };

      setCalculation(calculationResult);

    } catch (error) {
      console.error('Error calculating recipe:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao calcular receita',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuração */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Calculadora de Receita
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Produto</Label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um produto" />
                </SelectTrigger>
                <SelectContent>
                  {validProducts.filter(product => product.id && product.id.trim() !== '').map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Quantidade a Produzir</Label>
              <Input
                type="number"
                step="0.001"
                min="0.001"
                value={outputQuantity}
                onChange={(e) => setOutputQuantity(e.target.value)}
                placeholder="1.000"
              />
            </div>

            <div className="space-y-2">
              <Label>Unidade</Label>
              <Select value={outputUnit} onValueChange={(value: string) => setOutputUnit(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {activeUnits.length === 0 ? (
                    <SelectItem value="no-units" disabled>
                      Nenhuma unidade disponível
                    </SelectItem>
                  ) : (
                    activeUnits.filter(unit => unit.code && unit.code.trim() !== '').map((unit) => (
                      <SelectItem key={unit.id} value={unit.code}>
                        {unit.name} ({unit.code})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Overhead Fabril (R$/unidade)</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={overheadCost}
                onChange={(e) => setOverheadCost(e.target.value)}
                placeholder="2.50"
              />
            </div>

            <div className="space-y-2">
              <Label>Embalagem (R$/unidade)</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={packagingCost}
                onChange={(e) => setPackagingCost(e.target.value)}
                placeholder="0.15"
              />
            </div>

            <div className="space-y-2">
              <Label>Margem de Lucro (%)</Label>
              <Input
                type="number"
                step="5"
                min="0"
                value={profitMargin}
                onChange={(e) => setProfitMargin(e.target.value)}
                placeholder="30"
                className="text-center"
              />
            </div>
          </div>

          <Button onClick={calculateRecipe} disabled={loading} className="w-full">
            {loading ? 'Calculando...' : 'Calcular Receita'}
          </Button>
        </CardContent>
      </Card>

      {/* Resultados */}
      {calculation && (
        <>
          {/* Resumo de Custos */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Custo Materiais</p>
                    <p className="text-lg font-semibold">R$ {safeToFixed(calculation.unitCost, 4)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Custo Total</p>
                    <p className="text-lg font-semibold">R$ {safeToFixed(calculation.finalUnitCost, 4)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-purple-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Preço Sugerido</p>
                    <p className="text-lg font-semibold">R$ {safeToFixed(calculation.suggestedPrice, 2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Lucro/Unidade</p>
                    <p className="text-lg font-semibold">R$ {safeToFixed(calculation.suggestedPrice - calculation.finalUnitCost, 2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detalhamento dos Ingredientes */}
          <Card>
            <CardHeader>
              <CardTitle>Composição da Receita</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Material</TableHead>
                    <TableHead>Quantidade</TableHead>
                    <TableHead>Proporção</TableHead>
                    <TableHead>Custo Unit.</TableHead>
                    <TableHead>Custo Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {calculation.ingredients.map((ingredient, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">
                        {ingredient.materialName}
                      </TableCell>
                      <TableCell>
                        {safeToFixed(ingredient.quantity, 3)} {ingredient.unit}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {safeToFixed(ingredient.proportion, 1)}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        R$ {safeToFixed(ingredient.unitCost, 4)}
                      </TableCell>
                      <TableCell>
                        R$ {safeToFixed(ingredient.totalCost, 2)}
                      </TableCell>
                    </TableRow>
                  ))}

                  {/* Linha de totais */}
                  <TableRow className="border-t-2">
                    <TableCell className="font-semibold">TOTAL MATERIAIS</TableCell>
                    <TableCell className="font-semibold">
                      {safeToFixed(calculation.totalQuantity, 3)}
                    </TableCell>
                    <TableCell>
                      <Badge>100%</Badge>
                    </TableCell>
                    <TableCell></TableCell>
                    <TableCell className="font-semibold">
                      R$ {safeToFixed(calculation.totalCost, 2)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Breakdown de Custos */}
          <Card>
            <CardHeader>
              <CardTitle>Breakdown de Custos (por unidade)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span>Materiais:</span>
                  <span>R$ {safeToFixed(calculation.unitCost, 4)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Overhead Fabril:</span>
                  <span>R$ {safeToFixed(calculation.overheadCost, 2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Embalagem:</span>
                  <span>R$ {safeToFixed(calculation.packagingCost, 2)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between items-center font-semibold">
                  <span>Custo Total:</span>
                  <span>R$ {safeToFixed(calculation.finalUnitCost, 4)}</span>
                </div>
                <div className="flex justify-between items-center text-green-600">
                  <span>Margem ({calculation.profitMargin}%):</span>
                  <span>R$ {safeToFixed(calculation.suggestedPrice - calculation.finalUnitCost, 2)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between items-center font-bold text-lg">
                  <span>Preço de Venda:</span>
                  <span>R$ {safeToFixed(calculation.suggestedPrice, 2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
