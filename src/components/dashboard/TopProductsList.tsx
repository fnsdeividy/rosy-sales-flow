import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTopSellingProducts } from '@/hooks/use-dashboard-metrics';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, Package } from 'lucide-react';

interface TopProductsListProps {
  className?: string;
}

export function TopProductsList({ className }: TopProductsListProps) {
  const { topProducts, isLoading, error } = useTopSellingProducts(5);

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Produtos Mais Vendidos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 animate-pulse">
                <div className="h-8 w-8 bg-muted rounded" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-3 w-24 bg-muted rounded" />
                </div>
                <div className="h-4 w-16 bg-muted rounded" />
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
          <CardTitle>Produtos Mais Vendidos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-red-500 py-8">
            Erro ao carregar produtos mais vendidos
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Produtos Mais Vendidos</CardTitle>
        <p className="text-sm text-muted-foreground">
          Top {topProducts.length} produtos por quantidade vendida
        </p>
      </CardHeader>
      <CardContent>
        {topProducts.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
            <p>Nenhum produto vendido ainda</p>
          </div>
        ) : (
          <div className="space-y-4">
            {topProducts.map((product, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium truncate">
                      {product.name}
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      {product.quantity} vendas
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="h-3 w-3 text-green-600" />
                      <span className="text-xs text-muted-foreground">
                        Receita: {formatCurrency(product.revenue)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Ticket médio: {formatCurrency(product.revenue / product.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
