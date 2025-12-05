import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Unit } from '@/services/production';
import { useProducts } from '@/hooks/use-products';
import { useUnits } from '@/hooks/use-units';
import { filterValidUUIDs } from '@/lib/uuid-utils';
import { safeToFixed } from '@/lib/number-utils';

interface RecipeScalerProps {
  onClose: () => void;
}

export function RecipeScaler({ onClose }: RecipeScalerProps) {
  const [selectedProduct, setSelectedProduct] = useState('');
  const [targetQty, setTargetQty] = useState('');
  const [targetUnit, setTargetUnit] = useState<string>('');
  const [scaledRecipe, setScaledRecipe] = useState<any>(null);

  const { products } = useProducts();
  const { activeUnits } = useUnits();
  const validProducts = filterValidUUIDs(products);

  // Definir unidade padrão quando unidades carregarem
  useEffect(() => {
    if (activeUnits.length > 0 && !targetUnit) {
      const defaultUnit = activeUnits.find(u => u.code === 'L') || activeUnits[0];
      setTargetUnit(defaultUnit.code);
    }
  }, [activeUnits, targetUnit]);

  // Limpar seleção se o produto selecionado não for válido
  useEffect(() => {
    if (selectedProduct && validProducts.length > 0) {
      const isValidSelection = validProducts.some(product => product.id === selectedProduct);
      if (!isValidSelection) {
        setSelectedProduct('');
        setScaledRecipe(null);
      }
    }
  }, [selectedProduct, validProducts]);

  const handleScale = async () => {
    // This would call the API to scale the recipe
    // For now, just show a mock result
    setScaledRecipe({
      productId: selectedProduct,
      targetOutputQty: parseFloat(targetQty),
      targetUnit: targetUnit as Unit,
      scalingFactor: 2.5,
      ingredients: [
        {
          materialName: 'Lauril Sulfato de Sódio 70%',
          baseQty: 7,
          scaledQty: 17.5,
          finalQty: 17.85, // With waste
          wastePercent: 2,
          unit: Unit.kg,
        },
        {
          materialName: 'Ácido Sulfônico 90%',
          baseQty: 31,
          scaledQty: 77.5,
          finalQty: 78.25, // With waste
          wastePercent: 1,
          unit: Unit.L,
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="product">Produto</Label>
          <Select value={selectedProduct} onValueChange={setSelectedProduct}>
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

        <div className="space-y-2">
          <Label htmlFor="targetQty">Quantidade Desejada</Label>
          <Input
            id="targetQty"
            type="number"
            step="0.001"
            min="0.001"
            value={targetQty}
            onChange={(e) => setTargetQty(e.target.value)}
            placeholder="0.000"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="targetUnit">Unidade</Label>
          <Select value={targetUnit} onValueChange={(value: string) => setTargetUnit(value)}>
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

      <Button
        onClick={handleScale}
        disabled={!selectedProduct || !targetQty}
        className="w-full"
      >
        Escalar Receita
      </Button>

      {scaledRecipe && (
        <Card>
          <CardHeader>
            <CardTitle>Receita Escalada</CardTitle>
            <CardDescription>
              Fator de escala: {scaledRecipe.scalingFactor}x
              (de 100 {Unit.L} para {scaledRecipe.targetOutputQty} {scaledRecipe.targetUnit})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Material</TableHead>
                  <TableHead>Qty Base</TableHead>
                  <TableHead>Qty Escalada</TableHead>
                  <TableHead>Desperdício</TableHead>
                  <TableHead>Qty Final</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scaledRecipe.ingredients.map((ingredient: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      {ingredient.materialName}
                    </TableCell>
                    <TableCell>
                      {ingredient.baseQty} {ingredient.unit}
                    </TableCell>
                    <TableCell>
                      {safeToFixed(ingredient.scaledQty, 3)} {ingredient.unit}
                    </TableCell>
                    <TableCell>
                      {ingredient.wastePercent > 0 ? `+${ingredient.wastePercent}%` : '-'}
                    </TableCell>
                    <TableCell className="font-medium">
                      {safeToFixed(ingredient.finalQty, 3)} {ingredient.unit}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button variant="outline" onClick={onClose}>
          Fechar
        </Button>
      </div>
    </div>
  );
}
