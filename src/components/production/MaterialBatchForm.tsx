import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Material, Unit } from '@/services/production';
import { useUnits } from '@/hooks/use-units';
import { safeToFixed } from '@/lib/number-utils';

interface MaterialBatchFormProps {
  material: Material;
  onSave: (data: any) => void;
  onCancel: () => void;
}

export function MaterialBatchForm({ material, onSave, onCancel }: MaterialBatchFormProps) {
  const { activeUnits } = useUnits();
  const [formData, setFormData] = useState({
    qty: '',
    unit: material.baseUnit,
    unitCost: '',
    supplier: '',
    lotCode: '',
    expiryDate: '',
    receivedAt: new Date().toISOString().split('T')[0], // Today's date
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      qty: parseFloat(formData.qty),
      unit: formData.unit,
      unitCost: parseFloat(formData.unitCost),
      supplier: formData.supplier || null,
      lotCode: formData.lotCode || null,
      expiryDate: formData.expiryDate || null,
      receivedAt: formData.receivedAt,
    };

    onSave(data);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const totalCost = formData.qty && formData.unitCost
    ? safeToFixed(parseFloat(formData.qty) * parseFloat(formData.unitCost), 2)
    : '0.00';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="qty">Quantidade *</Label>
          <Input
            id="qty"
            type="number"
            step="0.001"
            min="0.001"
            value={formData.qty}
            onChange={(e) => handleChange('qty', e.target.value)}
            placeholder="0.000"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="unit">Unidade *</Label>
          <Select
            value={formData.unit}
            onValueChange={(value) => handleChange('unit', value)}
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

      <div className="space-y-2">
        <Label htmlFor="unitCost">Custo Unitário (R$) *</Label>
        <Input
          id="unitCost"
          type="number"
          step="0.0001"
          min="0.0001"
          value={formData.unitCost}
          onChange={(e) => handleChange('unitCost', e.target.value)}
          placeholder="0.0000"
          required
        />
        {formData.qty && formData.unitCost && (
          <p className="text-sm text-muted-foreground">
            Custo total: R$ {totalCost}
          </p>
        )}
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
            placeholder="Ex: L20241201"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="receivedAt">Data de Recebimento *</Label>
          <Input
            id="receivedAt"
            type="date"
            value={formData.receivedAt}
            onChange={(e) => handleChange('receivedAt', e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="expiryDate">Data de Validade</Label>
          <Input
            id="expiryDate"
            type="date"
            value={formData.expiryDate}
            onChange={(e) => handleChange('expiryDate', e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">
          Adicionar Lote
        </Button>
      </div>
    </form>
  );
}
