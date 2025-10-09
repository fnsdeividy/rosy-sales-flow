import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Scale, Calculator, Edit, Trash2, AlertTriangle } from 'lucide-react';
import { RecipeForm } from './RecipeForm';
import { RecipeScaler } from './RecipeScaler';
import { materialsApi, ProductBom } from '@/services/production';
import { useProducts } from '@/hooks/use-products';
import { useToast } from '@/hooks/use-toast';
import { isValidUUIDAnyVersion, filterValidUUIDs, categorizeIds, isSeedDataId } from '@/lib/uuid-utils';

interface Recipe {
  productId: string;
  productName: string;
  items: ProductBom[];
  totalItems: number;
}

export function RecipesManagement() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [scalerDialogOpen, setScalerDialogOpen] = useState(false);
  const [invalidProductsCount, setInvalidProductsCount] = useState(0);
  const [seedProductsCount, setSeedProductsCount] = useState(0);

  const { products } = useProducts();
  const { toast } = useToast();

  useEffect(() => {
    loadRecipes();
  }, [products]);

  const loadRecipes = async () => {
    if (products.length === 0) return;

    try {
      setLoading(true);
      const recipesData: Recipe[] = [];

      // Categorizar produtos por tipo de ID
      const { validUUIDs, seedData, invalid } = categorizeIds(products);
      const validProducts = [...validUUIDs, ...seedData]; // Incluir dados de seed como válidos

      setInvalidProductsCount(invalid.length);
      setSeedProductsCount(seedData.length);

      if (invalid.length > 0) {
        console.warn(`${invalid.length} produto(s) com IDs inválidos foram ignorados`);
      }

      if (seedData.length > 0) {
        console.info(`${seedData.length} produto(s) de dados de seed detectados`);
      }

      // Buscar todas as receitas de uma vez usando API batch
      if (validProducts.length === 0) {
        setRecipes([]);
        return;
      }

      const productIds = validProducts.map(p => p.id);

      try {
        const response = await materialsApi.getMultipleProductsBom(productIds);
        const bomByProductId = response.data || {};

        // Criar lista de receitas apenas para produtos que têm BOM
        for (const product of validProducts) {
          const bomItems = bomByProductId[product.id];
          if (bomItems && bomItems.length > 0) {
            // Verificar se todos os campos necessários estão presentes
            const validBomItems = bomItems.filter(item =>
              item &&
              item.id &&
              item.material &&
              item.material.name
            );

            if (validBomItems.length > 0) {
              recipesData.push({
                productId: product.id,
                productName: product.name || 'Produto sem nome',
                items: validBomItems,
                totalItems: validBomItems.length,
              });
            }
          }
        }
      } catch (batchError) {
        console.warn('Batch API failed, falling back to individual calls:', batchError);

        // Fallback: usar chamadas individuais se a API batch falhar
        for (const product of validProducts) {
          try {
            const response = await materialsApi.getProductBom(product.id);
            if (response.data && response.data.length > 0) {
              const validBomItems = response.data.filter(item =>
                item &&
                item.id &&
                item.material &&
                item.material.name
              );

              if (validBomItems.length > 0) {
                recipesData.push({
                  productId: product.id,
                  productName: product.name || 'Produto sem nome',
                  items: validBomItems,
                  totalItems: validBomItems.length,
                });
              }
            }
          } catch (individualError) {
            console.log(`No recipe found for product ${product.name}:`, individualError.message);
          }
        }
      }

      setRecipes(recipesData);
    } catch (error) {
      console.error('Error loading recipes:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao carregar receitas',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRecipeSave = async (data: any) => {
    try {
      toast({
        title: 'Sucesso',
        description: 'Receita criada com sucesso',
      });
      setDialogOpen(false);
      loadRecipes();
    } catch (error) {
      console.error('Error saving recipe:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao salvar receita',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteRecipe = async (productId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta receita?')) return;

    try {
      const recipe = recipes.find(r => r.productId === productId);
      if (recipe) {
        // Deletar todos os itens da receita
        for (const item of recipe.items) {
          await materialsApi.deleteBomItem(item.id);
        }

        toast({
          title: 'Sucesso',
          description: 'Receita excluída com sucesso',
        });
        loadRecipes();
      }
    } catch (error) {
      console.error('Error deleting recipe:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao excluir receita',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Alertas para produtos com IDs problemáticos */}
      {seedProductsCount > 0 && (
        <Alert className="border-blue-200 bg-blue-50">
          <AlertTriangle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            {seedProductsCount} produto(s) de dados de seed detectados.
            Estes produtos podem ter limitações para exclusão ou edição por serem dados iniciais do sistema.
          </AlertDescription>
        </Alert>
      )}

      {invalidProductsCount > 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {invalidProductsCount} produto(s) foram ignorados por terem IDs inválidos.
            Estes produtos não podem ser usados para criar receitas até que sejam recriados com IDs válidos.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">Gestão de Receitas (BOM)</h2>
        <div className="flex gap-2">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-bom">
                <Plus className="h-4 w-4 mr-2" />
                Nova Receita
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Nova Receita (BOM)</DialogTitle>
              </DialogHeader>
              <RecipeForm
                onSave={handleRecipeSave}
                onCancel={() => setDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={scalerDialogOpen} onOpenChange={setScalerDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="scale-recipe">
                <Scale className="h-4 w-4 mr-2" />
                Escalar Receita
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Escalar Receita</DialogTitle>
              </DialogHeader>
              <RecipeScaler onClose={() => setScalerDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Receitas Disponíveis</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <p>Carregando receitas...</p>
              </div>
            ) : recipes.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <p>Nenhuma receita cadastrada</p>
                <p className="text-sm">Clique em "Nova Receita" para começar</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recipes.map((recipe) => (
                  <div key={recipe.productId} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">{recipe.productName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {recipe.totalItems} {recipe.totalItems === 1 ? 'item' : 'itens'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // TODO: Implementar edição de receita
                            toast({
                              title: 'Em desenvolvimento',
                              description: 'Funcionalidade de edição em breve',
                            });
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteRecipe(recipe.productId)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Materiais:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {recipe.items.map((item) => (
                          <div key={item.id} className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded">
                            <span>{item.material?.name || 'Material não encontrado'}</span>
                            <span className="font-medium">
                              {item.qty} {item.unit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Seção de Conversões de Unidades */}
      <Card data-testid="unit-conversions" className="unit-conversions">
        <CardHeader>
          <CardTitle>Conversões de Unidades</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">De:</label>
              <select name="fromUnit" className="w-full mt-1 p-2 border rounded">
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="L">L</option>
                <option value="ml">ml</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Para:</label>
              <select name="toUnit" className="w-full mt-1 p-2 border rounded">
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="L">L</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Quantidade:</label>
              <input
                name="quantity"
                type="number"
                placeholder="2.5"
                className="w-full mt-1 p-2 border rounded"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button data-testid="convert">Converter</Button>
            <div className="conversion-result p-2 bg-gray-50 rounded flex-1" data-testid="conversion-result">
              Resultado aparecerá aqui
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seção de Métodos de Custeio */}
      <Card>
        <CardHeader>
          <CardTitle>Métodos de Custeio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <label className="flex items-center space-x-2">
              <input type="radio" name="costing-method" value="fifo" />
              <span>FIFO (First In, First Out)</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="radio" name="costing-method" value="wac" />
              <span>WAC (Weighted Average Cost)</span>
            </label>
          </div>
          <div className="unit-cost bg-blue-50 p-3 rounded" data-testid="unit-cost">
            <strong>Custo Unitário Atual: R$ 0,00</strong>
          </div>
        </CardContent>
      </Card>

      {/* Seção de Disponibilidade de Materiais */}
      <Card className="material-availability" data-testid="material-availability">
        <CardHeader>
          <CardTitle>Disponibilidade de Materiais</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-4">
            <p>Verificação de disponibilidade será exibida aqui</p>
            <div className="mt-2 flex gap-2 justify-center">
              <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-800">
                Material A: Disponível
              </span>
              <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-yellow-100 text-yellow-800">
                Material B: Baixo estoque
              </span>
              <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-red-100 text-red-800">
                Material C: Indisponível
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
