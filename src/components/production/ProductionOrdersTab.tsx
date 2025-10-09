import { useState, useEffect } from 'react';
import { Plus, Play, Square, CheckCircle, XCircle, Eye } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ProductionOrderForm } from './ProductionOrderForm';
import { ProductionOrder, ProductionOrderStatus, productionOrdersApi } from '@/services/production';
import { useToast } from '@/hooks/use-toast';
import { safeToFixed } from '@/lib/number-utils';

interface ProductionOrdersTabProps {
  onOrderUpdate?: () => void;
}

export function ProductionOrdersTab({ onOrderUpdate }: ProductionOrdersTabProps) {
  const [orders, setOrders] = useState<ProductionOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [finishDialogOpen, setFinishDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<ProductionOrder | null>(null);
  const [actualQuantity, setActualQuantity] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await productionOrdersApi.getAll();
      setOrders(response.data);
    } catch (error) {
      console.error('Error loading production orders:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao carregar ordens de produção',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOrderSave = async (data: any) => {
    try {
      await productionOrdersApi.create(data);
      toast({
        title: 'Sucesso',
        description: 'Ordem de produção criada com sucesso',
      });
      setDialogOpen(false);
      loadOrders();
      onOrderUpdate?.();
    } catch (error) {
      console.error('Error saving production order:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao criar ordem de produção',
        variant: 'destructive',
      });
    }
  };

  const handleStartOrder = async (orderId: string) => {
    try {
      await productionOrdersApi.start(orderId, {
        startedAt: new Date().toISOString(),
      });
      toast({
        title: 'Sucesso',
        description: 'Produção iniciada com sucesso',
      });
      loadOrders();
      onOrderUpdate?.();
    } catch (error) {
      console.error('Error starting production:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao iniciar produção',
        variant: 'destructive',
      });
    }
  };

  const handleFinishOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    setSelectedOrder(order);
    setActualQuantity(order.plannedOutputQty?.toString() || '');
    setFinishDialogOpen(true);
  };

  const confirmFinishOrder = async () => {
    if (!selectedOrder || !actualQuantity) return;

    try {
      await productionOrdersApi.finish(selectedOrder.id, {
        finishedAt: new Date().toISOString(),
        actualOutputQty: parseFloat(actualQuantity),
      });
      toast({
        title: 'Sucesso',
        description: 'Produção finalizada com sucesso',
      });
      setFinishDialogOpen(false);
      setActualQuantity('');
      setSelectedOrder(null);
      loadOrders();
      onOrderUpdate?.();
    } catch (error) {
      console.error('Error finishing production:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao finalizar produção',
        variant: 'destructive',
      });
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setOrderToCancel(orderId);
    setCancelDialogOpen(true);
  };

  const confirmCancelOrder = async () => {
    if (!orderToCancel) return;

    try {
      await productionOrdersApi.cancel(orderToCancel);
      toast({
        title: 'Sucesso',
        description: 'Ordem cancelada com sucesso',
      });
      setCancelDialogOpen(false);
      setOrderToCancel(null);
      loadOrders();
      onOrderUpdate?.();
    } catch (error) {
      console.error('Error canceling production:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao cancelar ordem',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status: ProductionOrderStatus) => {
    switch (status) {
      case ProductionOrderStatus.draft:
        return <Badge variant="secondary">Rascunho</Badge>;
      case ProductionOrderStatus.in_progress:
        return <Badge variant="default">Em Produção</Badge>;
      case ProductionOrderStatus.finished:
        return <Badge variant="outline" className="text-green-600">Finalizada</Badge>;
      case ProductionOrderStatus.canceled:
        return <Badge variant="destructive">Cancelada</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getActionButtons = (order: ProductionOrder) => {
    switch (order.status) {
      case ProductionOrderStatus.draft:
        return (
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleStartOrder(order.id)}
              title="Iniciar Produção"
            >
              <Play className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleCancelOrder(order.id)}
              title="Cancelar"
            >
              <XCircle className="h-4 w-4" />
            </Button>
          </div>
        );
      case ProductionOrderStatus.in_progress:
        return (
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleFinishOrder(order.id)}
              title="Finalizar Produção"
            >
              <CheckCircle className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleCancelOrder(order.id)}
              title="Cancelar"
            >
              <XCircle className="h-4 w-4" />
            </Button>
          </div>
        );
      default:
        return (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSelectedOrder(order);
              setDetailsDialogOpen(true);
            }}
            title="Ver Detalhes"
          >
            <Eye className="h-4 w-4" />
          </Button>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Ordens de Produção</h2>
          <p className="text-muted-foreground">
            Gerencie ordens de produção e acompanhe custos
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nova Ordem de Produção
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nova Ordem de Produção</DialogTitle>
            </DialogHeader>
            <div className="max-h-[calc(90vh-120px)] overflow-y-auto pr-2">
              <ProductionOrderForm
                onSave={handleOrderSave}
                onCancel={() => setDialogOpen(false)}
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Ordens</CardTitle>
          <CardDescription>
            {orders.length} ordem(ns) de produção
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead>Quantidade</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Custo</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center">
                    Carregando...
                  </TableCell>
                </TableRow>
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center">
                    Nenhuma ordem de produção encontrada
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono">
                      {order.batchCode || order.id.slice(0, 8)}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{order.productName || 'Produto'}</div>
                        <div className="text-sm text-muted-foreground">
                          Método: {(order.costingMethodSnapshot || '').toUpperCase()}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div>
                          {order.actualOutputQty || order.plannedOutputQty} {order.plannedUnit}
                        </div>
                        {order.actualOutputQty && order.actualOutputQty !== order.plannedOutputQty && (
                          <div className="text-sm text-muted-foreground">
                            Planejado: {order.plannedOutputQty} {order.plannedUnit}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell>
                      {order.totalCost ? (
                        <div>
                          <div>R$ {safeToFixed(order.totalCost, 2)}</div>
                          {order.unitCost && (
                            <div className="text-sm text-muted-foreground">
                              R$ {safeToFixed(order.unitCost, 4)}/{order.plannedUnit}
                            </div>
                          )}
                        </div>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{new Date(order.createdAt).toLocaleDateString()}</div>
                        {order.finishedAt && (
                          <div className="text-muted-foreground">
                            Finalizada: {new Date(order.finishedAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getActionButtons(order)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Order Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              Detalhes da Ordem - {selectedOrder?.batchCode || 'N/A'}
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Informações Gerais</h4>
                  <div className="space-y-1 text-sm">
                    <p><strong>Produto:</strong> {selectedOrder.productName}</p>
                    <p><strong>Status:</strong> {selectedOrder.status}</p>
                    <p><strong>Método de Custeio:</strong> {(selectedOrder.costingMethodSnapshot || '').toUpperCase()}</p>
                    <p><strong>Overhead:</strong> R$ {safeToFixed(selectedOrder.overheadPercent, 2)}/unidade</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Custos</h4>
                  <div className="space-y-1 text-sm">
                    <p><strong>Custo Total:</strong> R$ {selectedOrder.totalCost ? safeToFixed(selectedOrder.totalCost, 2) : 'N/A'}</p>
                    <p><strong>Custo Unitário:</strong> R$ {selectedOrder.unitCost ? safeToFixed(selectedOrder.unitCost, 4) : 'N/A'}</p>
                    <p><strong>Embalagem/Unidade:</strong> R$ {safeToFixed(selectedOrder.packagingCostPerOutputUnit, 4)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Finish Order Dialog */}
      <Dialog open={finishDialogOpen} onOpenChange={setFinishDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Finalizar Produção
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              <p><strong>Produto:</strong> {selectedOrder?.productName}</p>
              <p><strong>Quantidade Planejada:</strong> {selectedOrder?.plannedOutputQty} {selectedOrder?.plannedUnit}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="actualQuantity">Quantidade Produzida *</Label>
              <Input
                id="actualQuantity"
                type="number"
                step="0.001"
                min="0"
                value={actualQuantity}
                onChange={(e) => setActualQuantity(e.target.value)}
                placeholder="Digite a quantidade produzida"
                className="text-lg"
              />
              {selectedOrder && (
                <p className="text-xs text-muted-foreground">
                  Unidade: {selectedOrder.plannedUnit}
                </p>
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setFinishDialogOpen(false);
                  setActualQuantity('');
                  setSelectedOrder(null);
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={confirmFinishOrder}
                disabled={!actualQuantity || parseFloat(actualQuantity) <= 0}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Finalizar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Order Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              Cancelar Ordem de Produção
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Tem certeza que deseja cancelar esta ordem de produção? Esta ação não pode ser desfeita.
            </p>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setCancelDialogOpen(false);
                  setOrderToCancel(null);
                }}
                className="flex-1"
              >
                Não, manter ordem
              </Button>
              <Button
                onClick={confirmCancelOrder}
                variant="destructive"
                className="flex-1"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Sim, cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
