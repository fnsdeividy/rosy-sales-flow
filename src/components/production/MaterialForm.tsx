import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, Edit } from 'lucide-react';
import { Material, Unit, BatchStatus, MaterialBatch } from '@/services/production';
import { useUnits } from '@/hooks/use-units';
import { safeToFixed } from '@/lib/number-utils';

interface MaterialFormProps {
  material?: Material | null;
  materialBatches?: MaterialBatch[];
  onSave: (data: any) => void;
  onCancel: () => void;
  onBatchUpdate?: (batchId: string, data: Partial<MaterialBatch>) => void;
  onBatchDelete?: (batchId: string) => void;
  onBatchCreate?: (data: Omit<MaterialBatch, 'id' | 'createdAt' | 'updatedAt' | 'totalCost'>) => void;
}

export function MaterialForm({
  material,
  materialBatches = [],
  onSave,
  onCancel,
  onBatchUpdate,
  onBatchDelete,
  onBatchCreate
}: MaterialFormProps) {
  const { activeUnits } = useUnits();

  const [formData, setFormData] = useState({
    name: '',
    baseUnit: '',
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

  const [editingBatch, setEditingBatch] = useState<string | null>(null);
  const [newBatch, setNewBatch] = useState({
    qty: '',
    unitCost: '',
    supplier: '',
    lotCode: '',
    status: BatchStatus.available,
  });

  // Definir unidade padrão quando unidades carregarem
  useEffect(() => {
    if (activeUnits.length > 0 && !formData.baseUnit) {
      const defaultUnit = activeUnits.find(u => u.code === 'kg') || activeUnits[0];
      setFormData(prev => ({ ...prev, baseUnit: defaultUnit.code }));
    }
  }, [activeUnits]);

  useEffect(() => {
    if (material) {
      setFormData({
        name: material.name,
        baseUnit: material.baseUnit,
        densityGPerMl: material.densityGPerMl?.toString() || '',
        sku: material.sku || '',
        minStock: material.minStock.toString(),
        // Para edição, permitir criar lote inicial se desejado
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
      baseUnit: formData.baseUnit as Unit,
      densityGPerMl: formData.densityGPerMl ? parseFloat(formData.densityGPerMl) : null,
      sku: formData.sku || null,
      minStock: parseFloat(formData.minStock),
    };

    // Se tiver lote inicial (criação ou edição com lote)
    const batchData = formData.createInitialBatch && formData.initialQty && formData.initialUnitCost ? {
      qty: parseFloat(formData.initialQty),
      unit: formData.baseUnit,
      unitCost: parseFloat(formData.initialUnitCost),
      supplier: formData.supplier || null,
      lotCode: formData.lotCode || null,
      receivedAt: new Date(),
      status: BatchStatus.available,
    } : null;

    onSave({ material: materialData, batch: batchData });
  };

  const handleChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleBatchChange = (field: string, value: string) => {
    setNewBatch(prev => ({ ...prev, [field]: value }));
  };

  const handleCreateBatch = () => {
    if (newBatch.qty && newBatch.unitCost && onBatchCreate) {
      const batchData = {
        qty: parseFloat(newBatch.qty),
        unit: formData.baseUnit,
        unitCost: parseFloat(newBatch.unitCost),
        supplier: newBatch.supplier || null,
        lotCode: newBatch.lotCode || null,
        receivedAt: new Date(),
        // Removed status to prevent inclusion in request
      };
      onBatchCreate({
        ...batchData,
        materialId: material?.id || '',
      });
      setNewBatch({
        qty: '',
        unitCost: '',
        supplier: '',
        lotCode: '',
      });
    }
  };

  const handleUpdateBatch = (batchId: string, field: string, value: string | number) => {
    if (onBatchUpdate) {
      onBatchUpdate(batchId, { [field]: value });
    }
    setEditingBatch(null);
  };

  const handleDeleteBatch = (batchId: string) => {
    if (onBatchDelete && confirm('Tem certeza que deseja excluir este lote?')) {
      onBatchDelete(batchId);
    }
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

        <div className="space-y-2">
          <Label htmlFor="minStock">Estoque Mínimo *</Label>
          <Input
            id="minStock"
            type="number"
            step="0.001"
            min="0"
            value={formData.minStock}
            onChange={(e) => handleChange('minStock', e.target.value)}
            placeholder="0.000"
            required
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
                  onChange={(e) => handleChange('createInitialBatch', e.target.checked)}
                />
                <Label htmlFor="createInitialBatch">Criar lote inicial</Label>
              </div>

              {formData.createInitialBatch && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="initialQty">Quantidade Inicial *</Label>
                      <Input
                        id="initialQty"
                        type="number"
                        step="0.001"
                        min="0.001"
                        value={formData.initialQty}
                        onChange={(e) => handleChange('initialQty', e.target.value)}
                        placeholder="0.000"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="initialUnitCost">Preço por {formData.baseUnit} (R$) *</Label>
                      <Input
                        id="initialUnitCost"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={formData.initialUnitCost}
                        onChange={(e) => handleChange('initialUnitCost', e.target.value)}
                        placeholder="0.00"
                        required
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

      {/* Seção de Gestão de Lotes - apenas para edição */}
      {material && (
        <>
          <Separator />
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Gestão de Lotes</CardTitle>
              <CardDescription>
                Gerencie os lotes existentes deste material
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Lista de Lotes Existentes */}
              <div className="space-y-3">
                <h4 className="font-medium">Lotes Existentes</h4>
                {materialBatches.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhum lote cadastrado</p>
                ) : (
                  materialBatches.map((batch) => (
                    <div key={batch.id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          {editingBatch === batch.id ? (
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <Input
                                  type="number"
                                  step="0.001"
                                  value={batch.qty}
                                  onChange={(e) => handleUpdateBatch(batch.id, 'qty', parseFloat(e.target.value))}
                                />
                                <Input
                                  type="number"
                                  step="0.01"
                                  value={batch.unitCost}
                                  onChange={(e) => handleUpdateBatch(batch.id, 'unitCost', parseFloat(e.target.value))}
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <Input
                                  value={batch.supplier || ''}
                                  onChange={(e) => handleUpdateBatch(batch.id, 'supplier', e.target.value)}
                                  placeholder="Fornecedor"
                                />
                                <Input
                                  value={batch.lotCode || ''}
                                  onChange={(e) => handleUpdateBatch(batch.id, 'lotCode', e.target.value)}
                                  placeholder="Código do lote"
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <div className="flex justify-between items-center">
                                <div className="font-medium">
                                  {safeToFixed(batch.qty, 3)} {batch.unit}
                                </div>
                                <div className="font-bold text-green-600">
                                  R$ {safeToFixed(batch.totalCost, 2)}
                                </div>
                              </div>
                              <div className="flex justify-between text-sm text-muted-foreground">
                                <span>R$ {safeToFixed(batch.unitCost, 4)}/{batch.unit}</span>
                                <span>{new Date(batch.receivedAt).toLocaleDateString('pt-BR')}</span>
                              </div>
                              {batch.supplier && (
                                <div className="text-xs text-muted-foreground">
                                  Fornecedor: {batch.supplier}
                                </div>
                              )}
                              {batch.lotCode && (
                                <div className="text-xs text-muted-foreground">
                                  Lote: {batch.lotCode}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <Badge
                            variant={
                              batch.status === 'available'
                                ? 'default'
                                : batch.status === 'reserved'
                                  ? 'secondary'
                                  : 'outline'
                            }
                          >
                            {batch.status}
                          </Badge>
                          {editingBatch !== batch.id && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingBatch(batch.id)}
                              className="h-6 w-6 p-0"
                              title="Editar lote"
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteBatch(batch.id)}
                            className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                            title="Excluir lote"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Adicionar Novo Lote */}
              <div className="space-y-3">
                <h4 className="font-medium">Adicionar Novo Lote</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Quantidade *</Label>
                    <Input
                      type="number"
                      step="0.001"
                      min="0.001"
                      value={newBatch.qty}
                      onChange={(e) => handleBatchChange('qty', e.target.value)}
                      placeholder="0.000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Preço por {formData.baseUnit} (R$) *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={newBatch.unitCost}
                      onChange={(e) => handleBatchChange('unitCost', e.target.value)}
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Fornecedor</Label>
                    <Input
                      value={newBatch.supplier}
                      onChange={(e) => handleBatchChange('supplier', e.target.value)}
                      placeholder="Nome do fornecedor"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Código do Lote</Label>
                    <Input
                      value={newBatch.lotCode}
                      onChange={(e) => handleBatchChange('lotCode', e.target.value)}
                      placeholder="Ex: LT-2024-001"
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={handleCreateBatch}
                  disabled={!newBatch.qty || !newBatch.unitCost}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Lote
                </Button>
              </div>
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
