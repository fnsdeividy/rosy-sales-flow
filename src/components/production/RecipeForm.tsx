import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';
import { useProducts } from '@/hooks/use-products';
import { materialsApi, Material } from '@/services/production';
import { Unit } from '@/services/production';
import { useToast } from '@/hooks/use-toast';
import { filterValidUUIDs } from '@/lib/uuid-utils';

interface RecipeItem {
  materialId: string;
  materialName: string;
  qty: number;
  unit: Unit;
}

interface RecipeFormProps {
  onSave: (data: any) => void;
  onCancel: () => void;
}

export function RecipeForm({ onSave, onCancel }: RecipeFormProps) {
  const [formData, setFormData] = useState({
    productId: '',
    name: '',
    description: '',
    outputQty: '',
    outputUnit: Unit.L,
  });

  const [recipeItems, setRecipeItems] = useState<RecipeItem[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(false);

  const { products } = useProducts();
  const { toast } = useToast();

  // Filtrar apenas produtos com IDs válidos
  const validProducts = filterValidUUIDs(products);

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    try {
      const response = await materialsApi.getAllMaterials();
      setMaterials(response.data);
    } catch (error) {
      console.error('Error loading materials:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao carregar matérias-primas',
        variant: 'destructive',
      });
    }
  };

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addRecipeItem = () => {
    setRecipeItems(prev => [...prev, {
      materialId: '',
      materialName: '',
      qty: 0,
      unit: Unit.g,
    }]);
  };

  const updateRecipeItem = (index: number, field: string, value: any) => {
    setRecipeItems(prev => prev.map((item, i) => {
      if (i === index) {
        const updatedItem = { ...item, [field]: value };

        // Se mudou o material, atualizar o nome também
        if (field === 'materialId') {
          const material = materials.find(m => m.id === value);
          updatedItem.materialName = material?.name || '';
          updatedItem.unit = material?.baseUnit || Unit.g;
        }

        return updatedItem;
      }
      return item;
    }));
  };

  const removeRecipeItem = (index: number) => {
    setRecipeItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.productId) {
      toast({
        title: 'Erro',
        description: 'Selecione um produto',
        variant: 'destructive',
      });
      return;
    }

    if (recipeItems.length === 0) {
      toast({
        title: 'Erro',
        description: 'Adicione pelo menos um item à receita',
        variant: 'destructive',
      });
      return;
    }

    const invalidItems = recipeItems.filter(item => !item.materialId || item.qty <= 0);
    if (invalidItems.length > 0) {
      toast({
        title: 'Erro',
        description: 'Todos os itens devem ter material e quantidade válidos',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      // Criar cada item da receita via API
      for (const item of recipeItems) {
        await materialsApi.createBomItem({
          productId: formData.productId,
          materialId: item.materialId,
          qty: item.qty,
          unit: item.unit,
        });
      }

      toast({
        title: 'Sucesso',
        description: 'Receita criada com sucesso',
      });

      onSave({
        productId: formData.productId,
        name: formData.name,
        description: formData.description,
        outputQty: parseFloat(formData.outputQty),
        outputUnit: formData.outputUnit,
        items: recipeItems,
      });
    } catch (error) {
      console.error('Error creating recipe:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao criar receita',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Informações Básicas */}
      <Card>
        <CardHeader>
          <CardTitle>Informações da Receita</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="productId">Produto *</Label>
              <Select
                value={formData.productId}
                onValueChange={(value) => handleFormChange('productId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um produto" />
                </SelectTrigger>
                <SelectContent>
                  {validProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Nome da Receita</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                placeholder="Ex: Receita Padrão"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              placeholder="Descrição da receita"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="outputQty">Quantidade de Saída</Label>
              <Input
                id="outputQty"
                type="number"
                step="0.001"
                min="0.001"
                value={formData.outputQty}
                onChange={(e) => handleFormChange('outputQty', e.target.value)}
                placeholder="1.000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="outputUnit">Unidade de Saída</Label>
              <Select
                value={formData.outputUnit}
                onValueChange={(value: Unit) => handleFormChange('outputUnit', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Unit.L}>Litros (L)</SelectItem>
                  <SelectItem value={Unit.kg}>Quilogramas (kg)</SelectItem>
                  <SelectItem value={Unit.g}>Gramas (g)</SelectItem>
                  <SelectItem value={Unit.ml}>Mililitros (ml)</SelectItem>
                  <SelectItem value={Unit.un}>Unidades (un)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Itens da Receita */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Itens da Receita</CardTitle>
          <Button type="button" onClick={addRecipeItem} size="sm">
            <Plus className="h-4 w-4 mr-1" />
            Adicionar Item
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {recipeItems.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <p>Nenhum item adicionado</p>
              <p className="text-sm">Clique em "Adicionar Item" para começar</p>
            </div>
          ) : (
            recipeItems.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-5 space-y-2">
                  <Label>Material</Label>
                  <Select
                    value={item.materialId}
                    onValueChange={(value) => updateRecipeItem(index, 'materialId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um material" />
                    </SelectTrigger>
                    <SelectContent>
                      {materials.map((material) => (
                        <SelectItem key={material.id} value={material.id}>
                          {material.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-3 space-y-2">
                  <Label>Quantidade</Label>
                  <Input
                    type="number"
                    step="0.001"
                    min="0.001"
                    value={item.qty}
                    onChange={(e) => updateRecipeItem(index, 'qty', parseFloat(e.target.value) || 0)}
                    placeholder="0.000"
                  />
                </div>

                <div className="col-span-3 space-y-2">
                  <Label>Unidade</Label>
                  <Select
                    value={item.unit}
                    onValueChange={(value: Unit) => updateRecipeItem(index, 'unit', value)}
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

                <div className="col-span-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeRecipeItem(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Botões de Ação */}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar Receita'}
        </Button>
      </div>
    </form>
  );
}
