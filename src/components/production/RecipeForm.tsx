import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';
import { VolumeQuantityInput, WeightQuantityInput } from '@/components/ui/quantity-input';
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

          // Verificar se o material já foi selecionado em outro item
          const isDuplicate = prev.some((otherItem, otherIndex) =>
            otherIndex !== index && otherItem.materialId === value
          );

          if (isDuplicate && value) {
            toast({
              title: 'Aviso',
              description: `O material "${material?.name}" já foi adicionado à receita. Cada material pode aparecer apenas uma vez.`,
              variant: 'destructive',
            });
            // Não atualizar se for duplicata
            return item;
          }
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

    // Verificar duplicatas na própria receita
    const materialIds = recipeItems.map(item => item.materialId);
    const duplicates = materialIds.filter((id, index) => materialIds.indexOf(id) !== index);
    if (duplicates.length > 0) {
      const duplicateMaterials = recipeItems
        .filter(item => duplicates.includes(item.materialId))
        .map(item => item.materialName)
        .filter((name, index, arr) => arr.indexOf(name) === index);

      toast({
        title: 'Erro',
        description: `Material(is) duplicado(s): ${duplicateMaterials.join(', ')}. Cada material pode aparecer apenas uma vez na receita.`,
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      // Verificar se já existe receita para este produto
      let existingBom = [];
      try {
        const existingResponse = await materialsApi.getProductBom(formData.productId);
        existingBom = existingResponse.data || [];
      } catch (error) {
        // Se não encontrar receita, continuar normalmente
        console.log('No existing BOM found, creating new one');
      }

      // Verificar se algum material já existe na receita
      const conflictingMaterials = recipeItems.filter(item =>
        existingBom.some(existing => existing.materialId === item.materialId)
      );

      if (conflictingMaterials.length > 0) {
        const conflictNames = conflictingMaterials.map(item => item.materialName).join(', ');
        toast({
          title: 'Erro',
          description: `Este produto já possui uma receita com o(s) material(is): ${conflictNames}. Edite a receita existente ou remova os materiais duplicados.`,
          variant: 'destructive',
        });
        return;
      }

      // Criar cada item da receita via API
      const createdItems = [];
      for (const item of recipeItems) {
        try {
          const createdItem = await materialsApi.createBomItem({
            productId: formData.productId,
            materialId: item.materialId,
            qty: item.qty,
            unit: item.unit,
          });
          createdItems.push(createdItem);
        } catch (itemError: any) {
          console.error('Error creating BOM item:', itemError);

          // Se falhar, tentar desfazer os itens já criados
          for (const created of createdItems) {
            try {
              await materialsApi.deleteBomItem(created.data.id);
            } catch (deleteError) {
              console.error('Error rolling back BOM item:', deleteError);
            }
          }

          // Tratar erro específico de constraint única
          if (itemError.message?.includes('Unique constraint failed') ||
            itemError.message?.includes('P2002')) {
            toast({
              title: 'Erro',
              description: `O material "${item.materialName}" já existe nesta receita. Cada material pode aparecer apenas uma vez por produto.`,
              variant: 'destructive',
            });
          } else {
            toast({
              title: 'Erro',
              description: `Erro ao adicionar material "${item.materialName}": ${itemError.message || 'Erro desconhecido'}`,
              variant: 'destructive',
            });
          }
          return;
        }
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
    } catch (error: any) {
      console.error('Error creating recipe:', error);

      let errorMessage = 'Erro ao criar receita';
      if (error.message?.includes('Unique constraint failed') || error.message?.includes('P2002')) {
        errorMessage = 'Alguns materiais já existem nesta receita. Verifique se não há duplicatas.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: 'Erro',
        description: errorMessage,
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
              <VolumeQuantityInput
                id="outputQty"
                value={formData.outputQty}
                onChange={(value) => handleFormChange('outputQty', value)}
                min={0.001}
                placeholder="1.000"
                quickValues={[0.5, 1, 2, 5, 10, 20]}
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
                      {materials.map((material) => {
                        const isAlreadySelected = recipeItems.some(
                          (recipeItem, recipeIndex) =>
                            recipeIndex !== index && recipeItem.materialId === material.id
                        );

                        return (
                          <SelectItem
                            key={material.id}
                            value={material.id}
                            disabled={isAlreadySelected}
                          >
                            {material.name}
                            {isAlreadySelected && (
                              <span className="text-xs text-muted-foreground ml-2">
                                (já selecionado)
                              </span>
                            )}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-3 space-y-2">
                  <Label>Quantidade</Label>
                  <WeightQuantityInput
                    value={item.qty.toString()}
                    onChange={(value) => updateRecipeItem(index, 'qty', parseFloat(value) || 0)}
                    min={0.001}
                    placeholder="0.000"
                    quickValues={[0.1, 0.5, 1, 2, 5, 10]}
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
