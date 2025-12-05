import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Package, BarChart3, Download } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { costsApi } from '@/services/production';
import { useProducts } from '@/hooks/use-products';
import { filterValidUUIDs } from '@/lib/uuid-utils';
import { useToast } from '@/hooks/use-toast';
import { safeToFixed } from '@/lib/number-utils';

export function ReportsTab() {
  const [selectedProduct, setSelectedProduct] = useState('');
  const [markup, setMarkup] = useState('30');
  const [suggestedPrice, setSuggestedPrice] = useState<any>(null);
  const [costHistory, setCostHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const { products } = useProducts();
  const validProducts = filterValidUUIDs(products);

  // Limpar seleção se o produto selecionado não for válido
  useEffect(() => {
    if (selectedProduct && validProducts.length > 0) {
      const isValidSelection = validProducts.some(product => product.id === selectedProduct);
      if (!isValidSelection) {
        setSelectedProduct('');
        setSuggestedPrice(null);
        setCostHistory([]);
      }
    }
  }, [selectedProduct, validProducts]);

  const handleGetSuggestedPrice = async () => {
    if (!selectedProduct) return;

    try {
      setLoading(true);
      const response = await costsApi.getSuggestedPrice(selectedProduct, parseFloat(markup));
      setSuggestedPrice(response.data);
    } catch (error) {
      console.error('Error getting suggested price:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao calcular preço sugerido',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGetCostHistory = async () => {
    if (!selectedProduct) return;

    try {
      setLoading(true);
      const response = await costsApi.getCostHistory(selectedProduct);
      setCostHistory(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error getting cost history:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao carregar histórico de custos',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Relatórios de Produção</h2>
        <p className="text-muted-foreground">
          Análises de custos, preços e histórico de produção
        </p>
      </div>

      {/* Price Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Sugestão de Preço
            </CardTitle>
            <CardDescription>
              Calcule preço de venda com base no custo unitário
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
              <Label htmlFor="markup">Margem de Lucro (%)</Label>
              <Input
                id="markup"
                type="number"
                step="0.1"
                min="0"
                value={markup}
                onChange={(e) => setMarkup(e.target.value)}
                placeholder="30.0"
              />
            </div>

            <Button
              onClick={handleGetSuggestedPrice}
              disabled={!selectedProduct || loading}
              className="w-full"
            >
              Calcular Preço Sugerido
            </Button>

            {suggestedPrice && (
              <div className="mt-4 p-4 border rounded-lg bg-muted/50">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Preço Sugerido</p>
                  <p className="text-2xl font-bold text-green-600">
                    R$ {safeToFixed(suggestedPrice.suggestedPrice, 2)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Margem: {suggestedPrice.markup}%
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Histórico de Custos
            </CardTitle>
            <CardDescription>
              Evolução do custo unitário ao longo do tempo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleGetCostHistory}
              disabled={!selectedProduct || loading}
              className="w-full"
              variant="outline"
            >
              Carregar Histórico
            </Button>

            {costHistory.length > 0 && (
              <div className="space-y-2">
                {costHistory.slice(0, 5).map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-2 border rounded">
                    <div className="text-sm">
                      <div className="font-medium">R$ {safeToFixed(item.unitCost, 4)}</div>
                      <div className="text-muted-foreground">
                        {new Date(item.date).toLocaleDateString()}
                      </div>
                    </div>
                    <Badge variant="outline">{(item.method || '').toUpperCase()}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Production Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Relatório de Custos
            </CardTitle>
            <CardDescription>
              Análise detalhada de custos por produto
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exportar PDF
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Consumo de Materiais
            </CardTitle>
            <CardDescription>
              Relatório de consumo por período
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exportar Excel
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Eficiência de Produção
            </CardTitle>
            <CardDescription>
              Análise de rendimento e perdas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exportar CSV
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Sample Cost Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>Últimas Produções - Breakdown de Custos</CardTitle>
          <CardDescription>
            Detalhamento dos custos das últimas ordens finalizadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead>Quantidade</TableHead>
                <TableHead>Custo Material</TableHead>
                <TableHead>Custo Embalagem</TableHead>
                <TableHead>Overhead</TableHead>
                <TableHead>Custo Total</TableHead>
                <TableHead>Custo/Unidade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {costHistory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                    Nenhum histórico de custos disponível
                  </TableCell>
                </TableRow>
              ) : (
                costHistory.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-mono">{item.code}</TableCell>
                    <TableCell>{item.productName}</TableCell>
                    <TableCell>{item.quantity} {item.unit}</TableCell>
                    <TableCell>R$ {safeToFixed(item.materialCost, 2)}</TableCell>
                    <TableCell>R$ {safeToFixed(item.packagingCost, 2)}</TableCell>
                    <TableCell>R$ {safeToFixed(item.overheadCost, 2)}</TableCell>
                    <TableCell className="font-medium">R$ {safeToFixed(item.totalCost, 2)}</TableCell>
                    <TableCell className="font-medium">R$ {safeToFixed(item.unitCost, 4)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
