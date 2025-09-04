import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLowStock } from '@/hooks/use-stock';
import { formatCurrency } from '@/lib/utils';
import {
  AlertTriangle,
  Package,
  ExternalLink,
  TrendingDown
} from 'lucide-react';

interface StockAlertsProps {
  className?: string;
}

export function StockAlerts({ className }: StockAlertsProps) {
  const { lowStockItems, isLoading, error } = useLowStock();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Alertas de Estoque</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 animate-pulse">
                <div className="h-10 w-10 bg-muted rounded" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-3 w-24 bg-muted rounded" />
                </div>
                <div className="h-6 w-16 bg-muted rounded" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Alertas de Estoque</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-red-500 py-8">
            Erro ao carregar alertas de estoque
          </div>
        </CardContent>
      </Card>
    );
  }

  const criticalItems = lowStockItems.filter(item => item.quantity === 0);
  const lowStockItemsFiltered = lowStockItems.filter(item => item.quantity > 0);

  const getStockStatus = (quantity: number, minQuantity: number) => {
    if (quantity === 0) return { label: 'Sem Estoque', color: 'bg-red-100 text-red-800' };
    if (quantity <= minQuantity) return { label: 'Estoque Baixo', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Normal', color: 'bg-green-100 text-green-800' };
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Alertas de Estoque</CardTitle>
            <p className="text-sm text-muted-foreground">
              {lowStockItems.length} produtos precisam de atenção
            </p>
          </div>
          {lowStockItems.length > 0 && (
            <Badge variant="destructive" className="flex items-center space-x-1">
              <AlertTriangle className="h-3 w-3" />
              <span>{lowStockItems.length}</span>
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {lowStockItems.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <Package className="h-12 w-12 mx-auto mb-4 text-green-500" />
            <p className="font-medium text-green-600">Estoque em dia!</p>
            <p className="text-sm">Todos os produtos estão com estoque adequado.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Produtos sem estoque - Crítico */}
            {criticalItems.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-red-600 mb-3 flex items-center">
                  <AlertTriangle className="h-4 w-4 mr-1" />
                  Crítico ({criticalItems.length})
                </h4>
                <div className="space-y-3">
                  {criticalItems.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 bg-red-100 rounded-lg flex items-center justify-center">
                          <Package className="h-5 w-5 text-red-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{item.product?.name || 'Produto'}</p>
                          <p className="text-xs text-muted-foreground">
                            SKU: {item.product?.sku || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-red-100 text-red-800">
                          Sem Estoque
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          Mín: {item.minQuantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Produtos com estoque baixo */}
            {lowStockItemsFiltered.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-yellow-600 mb-3 flex items-center">
                  <TrendingDown className="h-4 w-4 mr-1" />
                  Estoque Baixo ({lowStockItemsFiltered.length})
                </h4>
                <div className="space-y-3">
                  {lowStockItemsFiltered.slice(0, 3).map((item) => {
                    const status = getStockStatus(item.quantity, item.minQuantity);
                    return (
                      <div key={item.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                            <Package className="h-5 w-5 text-yellow-600" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{item.product?.name || 'Produto'}</p>
                            <p className="text-xs text-muted-foreground">
                              SKU: {item.product?.sku || 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={status.color}>
                            {item.quantity} unidades
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            Mín: {item.minQuantity}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Botão para ver todos */}
            {lowStockItems.length > 6 && (
              <div className="pt-4 border-t">
                <Button variant="outline" className="w-full" size="sm">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Ver todos os alertas ({lowStockItems.length})
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
