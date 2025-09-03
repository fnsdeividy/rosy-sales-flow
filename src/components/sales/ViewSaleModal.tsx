import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2, Calendar, User, CreditCard, Package, DollarSign } from 'lucide-react';
import { useSaleById } from '@/hooks/use-sales';

interface ViewSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  saleId: string | null;
}

export function ViewSaleModal({ isOpen, onClose, saleId }: ViewSaleModalProps) {
  const { sale, isLoading, error } = useSaleById(saleId || '');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Concluída</Badge>;
      case 'pending':
        return <Badge variant="secondary">Pendente</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelada</Badge>;
      case 'refunded':
        return <Badge variant="outline">Reembolsada</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentMethodText = (method: string) => {
    switch (method) {
      case 'credit_card':
        return 'Cartão de Crédito';
      case 'debit_card':
        return 'Cartão de Débito';
      case 'cash':
        return 'Dinheiro';
      case 'pix':
        return 'PIX';
      case 'transfer':
        return 'Transferência';
      default:
        return method;
    }
  };

  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <div className="flex items-center justify-center h-32">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Carregando detalhes da venda...</span>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (error || !sale) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <div className="text-center py-8">
            <p className="text-destructive mb-4">
              {error || 'Erro ao carregar detalhes da venda'}
            </p>
            <Button onClick={onClose}>Fechar</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Detalhes da Venda #{sale.id}
          </DialogTitle>
          <DialogDescription>
            Informações completas sobre esta venda
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status e Total */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Status:</span>
              {getStatusBadge(sale.status)}
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                R$ {sale.total.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">Total da Venda</div>
            </div>
          </div>

          {/* Informações do Cliente */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Dados do Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium">Nome:</span>
                  <p className="text-sm text-muted-foreground">{sale.customerName}</p>
                </div>
                {sale.customerEmail && (
                  <div>
                    <span className="text-sm font-medium">Email:</span>
                    <p className="text-sm text-muted-foreground">{sale.customerEmail}</p>
                  </div>
                )}
                {sale.customerPhone && (
                  <div>
                    <span className="text-sm font-medium">Telefone:</span>
                    <p className="text-sm text-muted-foreground">{sale.customerPhone}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Informações da Venda */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Informações da Venda
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium">Data de Criação:</span>
                  <p className="text-sm text-muted-foreground">
                    {new Date(sale.createdAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium">Última Atualização:</span>
                  <p className="text-sm text-muted-foreground">
                    {new Date(sale.updatedAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium">Método de Pagamento:</span>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <CreditCard className="h-3 w-3" />
                    {getPaymentMethodText(sale.paymentMethod)}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium">ID da Venda:</span>
                  <p className="text-sm text-muted-foreground font-mono">{sale.id}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Itens da Venda */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Itens da Venda
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {sale.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{item.productName}</div>
                      <div className="text-sm text-muted-foreground">
                        R$ {item.price.toFixed(2)} cada
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        {item.quantity}x = R$ {(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="flex justify-between items-center p-4 bg-muted rounded-lg mt-4">
                <span className="text-lg font-medium flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Total:
                </span>
                <span className="text-2xl font-bold text-primary">
                  R$ {sale.total.toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={onClose}>Fechar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
