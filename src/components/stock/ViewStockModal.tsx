import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Package, MapPin, Calendar, AlertTriangle } from "lucide-react";
import { useStockById } from "@/hooks/use-stock";

interface ViewStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  stockId: string | null;
}

export function ViewStockModal({ isOpen, onClose, stockId }: ViewStockModalProps) {
  const { stock, isLoading, error } = useStockById(stockId || '');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default">Ativo</Badge>;
      case 'inactive':
        return <Badge variant="secondary">Inativo</Badge>;
      case 'reserved':
        return <Badge variant="outline">Reservado</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getStockLevel = (quantity: number, minQuantity: number, maxQuantity?: number) => {
    if (quantity <= minQuantity) {
      return {
        level: 'critical',
        color: 'text-destructive',
        badge: 'destructive',
        text: 'Crítico'
      };
    }
    if (maxQuantity && quantity <= minQuantity * 1.5) {
      return {
        level: 'low',
        color: 'text-yellow-600',
        badge: 'secondary',
        text: 'Baixo'
      };
    }
    return {
      level: 'normal',
      color: 'text-green-600',
      badge: 'default',
      text: 'Normal'
    };
  };

  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Carregando Estoque</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center h-32">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Carregando detalhes do estoque...</span>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (error || !stock) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Erro ao Carregar Estoque</DialogTitle>
          </DialogHeader>
          <div className="text-center py-8">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Erro ao carregar estoque</h3>
            <p className="text-muted-foreground">
              Não foi possível carregar os detalhes do item de estoque.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const stockLevel = getStockLevel(stock.quantity, stock.minQuantity, stock.maxQuantity);
  const percentage = stock.maxQuantity ? (stock.quantity / stock.maxQuantity) * 100 : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Detalhes do Estoque
          </DialogTitle>
          <DialogDescription>
            Informações completas sobre o item de estoque.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          {/* Informações do Produto */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Informações do Produto
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Nome do Produto</label>
                  <p className="text-lg font-semibold">{stock.product?.name || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">SKU</label>
                  <p className="text-lg">{stock.product?.sku || 'N/A'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Preço</label>
                  <p className="text-lg font-semibold text-green-600">
                    R$ {stock.product?.price ? Number(stock.product.price).toFixed(2) : '0,00'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="mt-1">{getStatusBadge(stock.status || 'active')}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Informações do Estoque */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Informações do Estoque
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Quantidade Atual</label>
                  <p className="text-2xl font-bold">{stock.quantity}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Quantidade Mínima</label>
                  <p className="text-2xl font-bold text-yellow-600">{stock.minQuantity}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Quantidade Máxima</label>
                  <p className="text-2xl font-bold text-blue-600">{stock.maxQuantity || 'N/A'}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-muted-foreground">Nível do Estoque</label>
                  <Badge variant={stockLevel.badge as any}>{stockLevel.text}</Badge>
                </div>
                {stock.maxQuantity && (
                  <Progress value={percentage} className="h-2" />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Localização</label>
                  <p className="text-lg flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {stock.location || 'Não especificada'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Loja</label>
                  <p className="text-lg">{stock.store?.name || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Informações de Data */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Informações de Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Criado em</label>
                  <p className="text-lg">
                    {new Date(stock.createdAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Atualizado em</label>
                  <p className="text-lg">
                    {new Date(stock.updatedAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
