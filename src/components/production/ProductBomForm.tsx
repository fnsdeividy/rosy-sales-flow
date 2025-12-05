import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ProductBom, Unit } from '@/services/production';
import { useProducts } from '@/hooks/use-products';
import { useUnits } from '@/hooks/use-units';
import { filterValidUUIDs } from '@/lib/uuid-utils';

interface ProductBomFormProps {
  materialId: string;
  bomItem?: ProductBom | null;
  onSave: (data: any) => void;
  onCancel: () => void;
}

export function ProductBomForm({ materialId, bomItem, onSave, onCancel }: ProductBomFormProps) {
  const { activeUnits } = useUnits();
  
  const [formData, setFormData] = useState({
    productId: '',
    qty: '',
    unit: '',
    wastePercent: '0',
    notes: '',
  });

  const { products } = useProducts();
  const validProducts = filterValidUUIDs(products);

  // Definir unidade padrão quando unidades carregarem
  useEffect(() => {
    if (activeUnits.length > 0 && !formData.unit) {
      const defaultUnit = activeUnits.find(u => u.code === 'kg') || activeUnits[0];
      setFormData(prev => ({ ...prev, unit: defaultUnit.code }));
    }
  }, [activeUnits]);

  useEffect(() => {
    if (bomItem) {
      setFormData({
        productId: bomItem.productId,
        qty: bomItem.qty.toString(),
        unit: bomItem.unit,
        wastePercent: bomItem.wastePercent.toString(),
        notes: bomItem.notes || '',
      });
    }
  }, [bomItem]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      productId: formData.productId,
      materialId,
      qty: parseFloat(formData.qty),
      unit: formData.unit as Unit,
      wastePercent: parseFloat(formData.wastePercent),
      notes: formData.notes || null,
    };

    onSave(data);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
              <SelectItem value={Unit.g}>Gramas (g)</SelectItem>
              <SelectItem value={Unit.kg}>Quilogramas (kg)</SelectItem>
              <SelectItem value={Unit.ml}>Mililitros (ml)</SelectItem>
              <SelectItem value={Unit.L}>Litros (L)</SelectItem>
              <SelectItem value={Unit.un}>Unidades (un)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="wastePercent">Desperdício (%)</Label>
        <Input
          id="wastePercent"
          type="number"
          step="0.1"
          min="0"
          max="100"
          value={formData.wastePercent}
          onChange={(e) => handleChange('wastePercent', e.target.value)}
          placeholder="0.0"
        />
        <p className="text-xs text-muted-foreground">
          Percentual de perda durante o processo
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Observações</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          placeholder="Observações sobre o uso deste material na receita"
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">
          {bomItem ? 'Atualizar' : 'Adicionar'} Item
        </Button>
      </div>
    </form>
  );
}
