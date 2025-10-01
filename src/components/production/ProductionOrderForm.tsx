import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { VolumeQuantityInput, MoneyQuantityInput } from '@/components/ui/quantity-input';
import { Unit, CostingMethod } from '@/services/production';

interface ProductionOrderFormProps {
  onSave: (data: any) => void;
  onCancel: () => void;
}

export function ProductionOrderForm({ onSave, onCancel }: ProductionOrderFormProps) {
  const [formData, setFormData] = useState({
    productId: '',
    plannedOutputQty: '',
    plannedUnit: Unit.L,
    costingMethodSnapshot: CostingMethod.fifo,
    overheadPercent: '15.00',
    packagingCostPerOutputUnit: '0.05',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      productId: formData.productId,
      plannedOutputQty: parseFloat(formData.plannedOutputQty),
      plannedUnit: formData.plannedUnit,
      costingMethodSnapshot: formData.costingMethodSnapshot,
      overheadPercent: parseFloat(formData.overheadPercent),
      packagingCostPerOutputUnit: parseFloat(formData.packagingCostPerOutputUnit),
    };

    onSave(data);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
              {/* Products would be loaded from API */}
              <SelectItem value="product1">Detergente Neutro</SelectItem>
              <SelectItem value="product2">Sabão Líquido</SelectItem>
              <SelectItem value="product3">Desinfetante</SelectItem>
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
          <VolumeQuantityInput
            id="plannedOutputQty"
            value={formData.plannedOutputQty}
            onChange={(value) => handleChange('plannedOutputQty', value)}
            min={0.001}
            placeholder="0.000"
            quickValues={[0.5, 1, 2, 5, 10, 25]}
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
              <SelectItem value={Unit.L}>Litros (L)</SelectItem>
              <SelectItem value={Unit.kg}>Quilogramas (kg)</SelectItem>
              <SelectItem value={Unit.un}>Unidades (un)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Custos Adicionais</CardTitle>
          <CardDescription>
            Configure os custos de overhead e embalagem
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="overheadPercent">Overhead Fabril (R$)</Label>
              <MoneyQuantityInput
                id="overheadPercent"
                value={formData.overheadPercent}
                onChange={(value) => handleChange('overheadPercent', value)}
                min={0}
                placeholder="15.00"
                quickValues={[1, 5, 10, 15, 20, 25]}
              />
              <p className="text-xs text-muted-foreground">
                Valor fixo de overhead por unidade produzida
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="packagingCostPerOutputUnit">Custo Embalagem/Unidade (R$)</Label>
              <MoneyQuantityInput
                id="packagingCostPerOutputUnit"
                value={formData.packagingCostPerOutputUnit}
                onChange={(value) => handleChange('packagingCostPerOutputUnit', value)}
                min={0}
                placeholder="0.0500"
                quickValues={[0.01, 0.05, 0.1, 0.25, 0.5, 1]}
              />
              <p className="text-xs text-muted-foreground">
                Custo de embalagem por unidade produzida
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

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
