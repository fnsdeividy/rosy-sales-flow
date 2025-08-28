import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, Package, TrendingDown, TrendingUp, Loader2 } from "lucide-react";
import { useStock, useLowStock } from "@/hooks/use-stock";
import { StockItem } from "@/services/stock.service";

export default function Estoque() {
  const { stockItems, isLoading, error } = useStock();
  const { lowStockItems } = useLowStock();

  // Calcular estatísticas
  const totalProducts = stockItems.length;
  const lowStockCount = lowStockItems.length;
  const totalValue = stockItems.reduce((sum, item) => sum + (item.quantity * 0), 0); // Preço seria calculado com produto

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-destructive mb-4">Erro ao carregar estoque</p>
          <Button onClick={() => window.location.reload()}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  const getStatusColor = (item: StockItem) => {
    if (item.quantity <= item.minQuantity) return "text-destructive";
    if (item.quantity <= item.minQuantity * 1.5) return "text-warning";
    return "text-success";
  };

  const getStatusBadge = (item: StockItem) => {
    if (item.quantity <= item.minQuantity) return "destructive";
    if (item.quantity <= item.minQuantity * 1.5) return "secondary";
    return "default";
  };

  const getStatusText = (item: StockItem) => {
    if (item.quantity <= item.minQuantity) return "Crítico";
    if (item.quantity <= item.minQuantity * 1.5) return "Baixo";
    return "Normal";
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Controle de Estoque</h2>
        <p className="text-muted-foreground">
          Monitore e gerencie seu estoque em tempo real
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Produtos
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
            <p className="text-xs text-muted-foreground">
              unidades em estoque
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Estoque Baixo
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{lowStockCount}</div>
            <p className="text-xs text-muted-foreground">
              produtos precisam reposição
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Valor do Estoque
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {totalValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              valor total investido
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Status do Estoque</CardTitle>
          <CardDescription>
            Acompanhe os níveis de estoque de cada produto
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Carregando estoque...</span>
            </div>
          ) : (
            <div className="space-y-6">
              {stockItems.map((item: StockItem) => {
                const percentage = (item.quantity / item.maxQuantity) * 100;

                return (
                  <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Produto ID: {item.productId}</p>
                          <p className="text-sm text-muted-foreground">Localização: {item.location}</p>
                        </div>
                        <Badge variant={getStatusBadge(item)}>
                          {getStatusText(item)}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Estoque atual: <span className={getStatusColor(item)}>{item.quantity}</span></span>
                          <span>Mín: {item.minQuantity} | Máx: {item.maxQuantity}</span>
                        </div>
                        <Progress
                          value={percentage}
                          className="h-2"
                        />
                      </div>

                      <p className="text-xs text-muted-foreground">
                        Última atualização: {new Date(item.lastUpdated).toLocaleDateString('pt-BR')}
                      </p>
                    </div>

                    <div className="ml-4 flex gap-2">
                      {getStatusText(item) !== "Normal" && (
                        <Button size="sm" variant="outline" className="text-primary">
                          Repor
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        Detalhes
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!isLoading && stockItems.length === 0 && (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Nenhum item em estoque</h3>
              <p className="text-muted-foreground">
                Comece adicionando produtos ao seu estoque
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}