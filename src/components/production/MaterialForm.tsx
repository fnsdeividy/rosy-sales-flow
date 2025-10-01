import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { MoneyQuantityInput, WeightQuantityInput } from '@/components/ui/quantity-input';
import { Material, Unit } from '@/services/production';

interface MaterialFormProps {
  material?: Material | null;
  onSave: (data: any) => void;
  onCancel: () => void;
}

export function MaterialForm({ material, onSave, onCancel }: MaterialFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    baseUnit: Unit.kg,
    densityGPerMl: '',
    sku: '',
    minStock: '0',
    // Campos para lote inicial
    initialQty: '',
    initialUnitCost: '',
    supplier: '',
    lotCode: '',
    createInitialBatch: true,
  });

  useEffect(() => {
    if (material) {
      setFormData({
        name: material.name,
        baseUnit: material.baseUnit,
        densityGPerMl: material.densityGPerMl?.toString() || '',
        sku: material.sku || '',
        minStock: material.minStock.toString(),
        // Para edição, não criar lote inicial
        initialQty: '',
        initialUnitCost: '',
        supplier: '',
        lotCode: '',
        createInitialBatch: false,
      });
    }
  }, [material]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const materialData = {
      name: formData.name,
      baseUnit: formData.baseUnit,
      densityGPerMl: formData.densityGPerMl ? parseFloat(formData.densityGPerMl) : null,
      sku: formData.sku || null,
      minStock: parseFloat(formData.minStock),
    };

    // Se for criação e tiver lote inicial
    const batchData = formData.createInitialBatch && formData.initialQty && formData.initialUnitCost ? {
      qty: parseFloat(formData.initialQty),
      unit: formData.baseUnit,
      unitCost: parseFloat(formData.initialUnitCost),
      totalCost: parseFloat(formData.initialQty) * parseFloat(formData.initialUnitCost),
      supplier: formData.supplier || null,
      lotCode: formData.lotCode || null,
    } : null;

    onSave({ material: materialData, batch: batchData });
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome do Material *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          placeholder="Ex: Lauril Sulfato de Sódio 70%"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="baseUnit">Unidade Base *</Label>
          <Select
            value={formData.baseUnit}
            onValueChange={(value) => handleChange('baseUnit', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={Unit.g}>Gramas (g)</SelectItem>
              <SelectItem value={Unit.kg}>Quilogramas (kg)</SelectItem>
              <SelectItem value={Unit.ml}>Mililitros (ml)</SelectItem>
              <SelectItem value={Unit.L}>Litros (L)</SelectItem>
              <SelectItem value={Unit.un}>Unidades (un)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="minStock">Estoque Mínimo *</Label>
          <WeightQuantityInput
            id="minStock"
            value={formData.minStock}
            onChange={(value) => handleChange('minStock', value)}
            min={0}
            unit={formData.baseUnit}
            quickValues={[1, 5, 10, 25, 50, 100]}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="sku">SKU</Label>
        <Input
          id="sku"
          value={formData.sku}
          onChange={(e) => handleChange('sku', e.target.value)}
          placeholder="Código do produto"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="densityGPerMl">Densidade (g/ml)</Label>
        <Input
          id="densityGPerMl"
          type="number"
          step="0.0001"
          min="0"
          value={formData.densityGPerMl}
          onChange={(e) => handleChange('densityGPerMl', e.target.value)}
          placeholder="Para conversões massa/volume"
        />
        <p className="text-xs text-muted-foreground">
          Necessário apenas para conversões entre massa e volume
        </p>
      </div>

      {/* Seção de Lote Inicial - apenas para criação */}
      {!material && (
        <>
          <Separator />
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Lote Inicial (Opcional)</CardTitle>
              <CardDescription>
                Adicione um lote inicial com quantidade e preço para começar com estoque
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="createInitialBatch"
                  checked={formData.createInitialBatch}
                  onChange={(e) => handleChange('createInitialBatch', e.target.checked.toString())}
                />
                <Label htmlFor="createInitialBatch">Criar lote inicial</Label>
              </div>

              {formData.createInitialBatch && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="initialQty">Quantidade Inicial *</Label>
                      <WeightQuantityInput
                        id="initialQty"
                        value={formData.initialQty}
                        onChange={(value) => handleChange('initialQty', value)}
                        min={0.001}
                        unit={formData.baseUnit}
                        quickValues={[1, 5, 10, 25, 50, 100]}
                        placeholder="0.000"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="initialUnitCost">Preço por {formData.baseUnit} *</Label>
                      <MoneyQuantityInput
                        id="initialUnitCost"
                        value={formData.initialUnitCost}
                        onChange={(value) => handleChange('initialUnitCost', value)}
                        min={0.01}
                        quickValues={[1, 5, 10, 25, 50, 100]}
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="supplier">Fornecedor</Label>
                      <Input
                        id="supplier"
                        value={formData.supplier}
                        onChange={(e) => handleChange('supplier', e.target.value)}
                        placeholder="Nome do fornecedor"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lotCode">Código do Lote</Label>
                      <Input
                        id="lotCode"
                        value={formData.lotCode}
                        onChange={(e) => handleChange('lotCode', e.target.value)}
                        placeholder="Ex: LT-2024-001"
                      />
                    </div>
                  </div>

                  {formData.initialQty && formData.initialUnitCost && (
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="text-sm">
                        <div className="font-medium text-green-800">
                          Valor Total do Lote: R$ {(parseFloat(formData.initialQty || '0') * parseFloat(formData.initialUnitCost || '0')).toFixed(2)}
                        </div>
                        <div className="text-green-600">
                          {formData.initialQty} {formData.baseUnit} × R$ {parseFloat(formData.initialUnitCost || '0').toFixed(4)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">
          {material ? 'Atualizar' : 'Criar'} Material
        </Button>
      </div>
    </form>
  );
}
