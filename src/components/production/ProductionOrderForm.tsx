import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ProductionCostCalculator } from './ProductionCostCalculator';
import { Calculator, Zap } from 'lucide-react';
import { Unit, CostingMethod } from '@/services/production';
import { useProducts } from '@/hooks/use-products';
import { useUnits } from '@/hooks/use-units';
import { filterValidUUIDs } from '@/lib/uuid-utils';

interface ProductionOrderFormProps {
  onSave: (data: any) => void;
  onCancel: () => void;
}

export function ProductionOrderForm({ onSave, onCancel }: ProductionOrderFormProps) {
  const [formData, setFormData] = useState({
    productId: '',
    plannedOutputQty: '',
    plannedUnit: '',
    costingMethodSnapshot: CostingMethod.fifo,
    overheadPercent: '15.00',
    packagingCostPerOutputUnit: '0.05',
  });

  const [useAutomaticCalculation, setUseAutomaticCalculation] = useState(true);
  const [calculatedCosts, setCalculatedCosts] = useState<{
    overheadPerUnit: number;
    packagingPerUnit: number;
    totalCost: number;
  } | null>(null);

  const { products } = useProducts();
  const { activeUnits } = useUnits();
  const validProducts = filterValidUUIDs(products);

  // Definir unidade padrão quando unidades carregarem
  useEffect(() => {
    if (activeUnits.length > 0 && !formData.plannedUnit) {
      const defaultUnit = activeUnits.find(u => u.code === 'L') || activeUnits[0];
      setFormData(prev => ({ ...prev, plannedUnit: defaultUnit.code }));
    }
  }, [activeUnits]);

  // Limpar seleção se o produto selecionado não for válido
  useEffect(() => {
    if (formData.productId && validProducts.length > 0) {
      const isValidSelection = validProducts.some(product => product.id === formData.productId);
      if (!isValidSelection) {
        setFormData(prev => ({ ...prev, productId: '' }));
        setCalculatedCosts(null);
      }
    }
  }, [formData.productId, validProducts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Usar custos calculados automaticamente se disponíveis
    const finalOverheadCost = useAutomaticCalculation && calculatedCosts
      ? calculatedCosts.overheadPerUnit
      : parseFloat(formData.overheadPercent);

    const finalPackagingCost = useAutomaticCalculation && calculatedCosts
      ? calculatedCosts.packagingPerUnit
      : parseFloat(formData.packagingCostPerOutputUnit);

    const data = {
      productId: formData.productId,
      plannedOutputQty: parseFloat(formData.plannedOutputQty),
      plannedUnit: formData.plannedUnit as Unit,
      costingMethodSnapshot: formData.costingMethodSnapshot,
      overheadPercent: finalOverheadCost,
      packagingCostPerOutputUnit: finalPackagingCost,
    };

    onSave(data);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCostsCalculated = (costs: {
    overheadPerUnit: number;
    packagingPerUnit: number;
    totalCost: number;
  }) => {
    setCalculatedCosts(costs);

    // Atualizar os campos do formulário se estiver usando cálculo automático
    if (useAutomaticCalculation) {
      setFormData(prev => ({
        ...prev,
        overheadPercent: costs.overheadPerUnit.toFixed(4),
        packagingCostPerOutputUnit: costs.packagingPerUnit.toFixed(4)
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="productId">Produto *</Label>
          <Select
            value={formData.productId}
            onValueChange={(value) => handleChange('productId', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione um produto" />
            </SelectTrigger>
            <SelectContent>
              {validProducts.length === 0 ? (
                <SelectItem value="no-products" disabled>
                  Nenhum produto disponível
                </SelectItem>
              ) : (
                validProducts.filter(product => product.id && product.id.trim() !== '').map((product) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.name}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="costingMethodSnapshot">Método de Custeio *</Label>
          <Select
            value={formData.costingMethodSnapshot}
            onValueChange={(value) => handleChange('costingMethodSnapshot', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={CostingMethod.fifo}>
                FIFO - Primeiro que Entra, Primeiro que Sai
              </SelectItem>
              <SelectItem value={CostingMethod.wac}>
                WAC - Custo Médio Ponderado
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="plannedOutputQty">Quantidade Planejada *</Label>
          <Input
            id="plannedOutputQty"
            type="number"
            step="0.001"
            min="0.001"
            value={formData.plannedOutputQty}
            onChange={(e) => handleChange('plannedOutputQty', e.target.value)}
            placeholder="0.000"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="plannedUnit">Unidade *</Label>
          <Select
            value={formData.plannedUnit}
            onValueChange={(value) => handleChange('plannedUnit', value)}
          >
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

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Custos Adicionais
          </CardTitle>
          <CardDescription>
            Configure os custos de overhead e embalagem
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Toggle para cálculo automático */}
          <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-blue-600" />
              <div>
                <div className="font-medium text-blue-800">Cálculo Automático</div>
                <div className="text-xs text-blue-600">
                  Baseado em custos fixos e consumo de materiais
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="useAutomaticCalculation"
                checked={useAutomaticCalculation}
                onChange={(e) => setUseAutomaticCalculation(e.target.checked)}
              />
              <Label htmlFor="useAutomaticCalculation">Ativar</Label>
            </div>
          </div>

          {/* Campos de custo */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="overheadPercent" className="flex items-center gap-2">
                Overhead Fabril (R$/unidade)
                {useAutomaticCalculation && calculatedCosts && (
                  <Badge variant="secondary" className="text-xs">
                    Auto
                  </Badge>
                )}
              </Label>
              <Input
                id="overheadPercent"
                type="number"
                step="0.01"
                min="0"
                value={formData.overheadPercent}
                onChange={(e) => handleChange('overheadPercent', e.target.value)}
                placeholder="15.00"
                disabled={useAutomaticCalculation}
              />
              <p className="text-xs text-muted-foreground">
                {useAutomaticCalculation
                  ? 'Calculado automaticamente baseado nos custos fixos'
                  : 'Valor fixo de overhead por unidade produzida'
                }
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="packagingCostPerOutputUnit" className="flex items-center gap-2">
                Custo Embalagem/Unidade (R$)
                {useAutomaticCalculation && calculatedCosts && (
                  <Badge variant="secondary" className="text-xs">
                    Auto
                  </Badge>
                )}
              </Label>
              <Input
                id="packagingCostPerOutputUnit"
                type="number"
                step="0.01"
                min="0"
                value={formData.packagingCostPerOutputUnit}
                onChange={(e) => handleChange('packagingCostPerOutputUnit', e.target.value)}
                placeholder="0.0500"
                disabled={useAutomaticCalculation}
              />
              <p className="text-xs text-muted-foreground">
                {useAutomaticCalculation
                  ? 'Calculado como % do custo das matérias-primas'
                  : 'Custo de embalagem por unidade produzida'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calculadora de Custos - apenas se cálculo automático estiver ativo */}
      {useAutomaticCalculation && formData.productId && formData.plannedOutputQty && (
        <>
          <Separator />
          <ProductionCostCalculator
            productId={formData.productId}
            outputQuantity={parseFloat(formData.plannedOutputQty) || 1}
            onCostsCalculated={handleCostsCalculated}
          />
        </>
      )}

      {formData.productId && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Verificação de Materiais</CardTitle>
            <CardDescription>
              Disponibilidade de matérias-primas para esta ordem
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 border rounded">
                <span className="text-sm">Lauril Sulfato de Sódio 70%</span>
                <span className="text-sm text-green-600">✓ Disponível</span>
              </div>
              <div className="flex items-center justify-between p-2 border rounded">
                <span className="text-sm">Ácido Sulfônico 90%</span>
                <span className="text-sm text-yellow-600">⚠ Parcial</span>
              </div>
              <div className="flex items-center justify-between p-2 border rounded">
                <span className="text-sm">Conservante</span>
                <span className="text-sm text-red-600">✗ Insuficiente</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">
          Criar Ordem de Produção
        </Button>
      </div>
    </form>
  );
}
