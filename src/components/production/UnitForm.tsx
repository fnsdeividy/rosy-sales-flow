import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Unit } from '@/services/units.service';
import { useUnits } from '@/hooks/use-units';

interface UnitFormProps {
  unit?: Unit | null;
  onSave: () => void;
  onCancel: () => void;
}

export function UnitForm({ unit, onSave, onCancel }: UnitFormProps) {
  const { createUnit, updateUnit, isCreating, isUpdating } = useUnits();
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    isActive: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (unit) {
      setFormData({
        code: unit.code,
        name: unit.name,
        description: unit.description || '',
        isActive: unit.isActive,
      });
    }
  }, [unit]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.code.trim()) {
      newErrors.code = 'Código é obrigatório';
    } else if (formData.code.length > 10) {
      newErrors.code = 'Código deve ter no máximo 10 caracteres';
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Nome deve ter no máximo 100 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    try {
      const data = {
        code: formData.code.trim().toUpperCase(),
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        isActive: formData.isActive,
      };

      if (unit) {
        await updateUnit(unit.id, data);
      } else {
        await createUnit(data);
      }

      onSave();
    } catch (error: any) {
      console.error('Error saving unit:', error);
      // O toast já é exibido pelo hook
    }
  };

  const handleChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="code">Código *</Label>
          <Input
            id="code"
            value={formData.code}
            onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
            placeholder="Ex: L, kg, un"
            maxLength={10}
            required
            disabled={!!unit} // Não permitir editar código após criação
          />
          {errors.code && (
            <p className="text-sm text-red-500">{errors.code}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Código único da unidade (ex: L, kg, g, ml, un)
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Nome *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Ex: Litros, Quilogramas"
            maxLength={100}
            required
          />
          {errors.name && (
            <p className="text-sm text-red-500">{errors.name}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Descrição opcional da unidade de medida"
          rows={3}
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isActive"
          checked={formData.isActive}
          onCheckedChange={(checked) => handleChange('isActive', checked)}
        />
        <Label htmlFor="isActive" className="cursor-pointer">
          Unidade ativa
        </Label>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isCreating || isUpdating}>
          {unit ? 'Atualizar' : 'Criar'} Unidade
        </Button>
      </div>
    </form>
  );
}

