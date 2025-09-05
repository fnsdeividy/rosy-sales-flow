import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Scale, Calculator } from 'lucide-react';

export function RecipesManagement() {
  const [recipes, setRecipes] = useState([]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">Gestão de Receitas (BOM)</h2>
        <div className="flex gap-2">
          <Button data-testid="add-bom">
            <Plus className="h-4 w-4 mr-2" />
            Nova Receita
          </Button>
          <Button variant="outline" data-testid="scale-recipe">
            <Scale className="h-4 w-4 mr-2" />
            Escalar Receita
          </Button>
        </div>
      </div>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Receitas Disponíveis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center text-muted-foreground py-8">
              <p>Nenhuma receita cadastrada</p>
              <p className="text-sm">Clique em "Nova Receita" para começar</p>
            </div>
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
