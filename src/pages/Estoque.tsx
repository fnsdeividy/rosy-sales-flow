import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { AlertTriangle, Package, TrendingDown, TrendingUp, Loader2, Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import { useStock, useLowStock } from "@/hooks/use-stock";
import { StockItem, CreateStockData, UpdateStockData } from "@/services/stock.service";
import { StockModal } from "@/components/stock/StockModal";
import { ViewStockModal } from "@/components/stock/ViewStockModal";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";

export default function Estoque() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStock, setEditingStock] = useState<StockItem | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    stockId: string | null;
  }>({ isOpen: false, stockId: null });
  const [viewStockId, setViewStockId] = useState<string | null>(null);

  const {
    stockItems,
    isLoading,
    error,
    createStock,
    updateStock,
    deleteStock,
    isCreating,
    isUpdating,
    isDeleting,
    refetch
  } = useStock();
  const { lowStockItems } = useLowStock();

  // Filtrar itens de estoque baseado no termo de busca
  const filteredStockItems = stockItems.filter((item: StockItem) =>
    item.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.product?.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calcular estatísticas
  const totalProducts = stockItems.length;
  const lowStockCount = lowStockItems.length;
  const totalValue = stockItems.reduce((sum, item) => sum + (item.quantity * (item.product?.price || 0)), 0);
  const totalCost = stockItems.reduce((sum, item) => sum + (item.totalCost || 0), 0);
  
  // Calcular breakdown de custos total (multiplicando custo unitário por quantidade em estoque)
  const totalMaterialCost = stockItems.reduce((sum, item) => {
    if (item.costBreakdown?.unitMaterialCost !== undefined) {
      return sum + (item.quantity * item.costBreakdown.unitMaterialCost);
    }
    return sum;
  }, 0);
  const totalPackagingCost = stockItems.reduce((sum, item) => {
    if (item.costBreakdown?.unitPackagingCost !== undefined) {
      return sum + (item.quantity * item.costBreakdown.unitPackagingCost);
    }
    return sum;
  }, 0);
  const totalOverheadCost = stockItems.reduce((sum, item) => {
    if (item.costBreakdown?.unitOverheadCost !== undefined) {
      return sum + (item.quantity * item.costBreakdown.unitOverheadCost);
    }
    return sum;
  }, 0);

  const handleCreateStock = () => {
    setEditingStock(null);
    setIsModalOpen(true);
  };

  const handleEditStock = (stock: StockItem) => {
    setEditingStock(stock);
    setIsModalOpen(true);
  };

  const handleDeleteStock = (stockId: string) => {
    setDeleteConfirmation({ isOpen: true, stockId });
  };

  const confirmDeleteStock = async () => {
    if (deleteConfirmation.stockId) {
      try {
        await deleteStock(deleteConfirmation.stockId);
        setDeleteConfirmation({ isOpen: false, stockId: null });
      } catch (error) {
        console.error("Erro ao excluir item de estoque:", error);
      }
    }
  };

  const cancelDeleteStock = () => {
    setDeleteConfirmation({ isOpen: false, stockId: null });
  };

  const handleViewStock = (stockId: string) => {
    setViewStockId(stockId);
  };

  const handleCloseViewModal = () => {
    setViewStockId(null);
  };

  const handleSaveStock = async (data: CreateStockData | UpdateStockData) => {
    try {
      if (editingStock) {
        await updateStock(data as UpdateStockData);
      } else {
        await createStock(data as CreateStockData);
      }
      setIsModalOpen(false);
      setEditingStock(null);
    } catch (error) {
      console.error("Erro ao salvar item de estoque:", error);
    }
  };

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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Controle de Estoque</h2>
          <p className="text-muted-foreground">
            Monitore e gerencie seu estoque em tempo real
          </p>
        </div>
        <Button onClick={handleCreateStock} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Adicionar Item
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar por produto, localização ou SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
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
              valor de venda total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Custo Total do Estoque
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">R$ {totalCost.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              custo total (produção + embalagens)
            </p>
            {(totalMaterialCost > 0 || totalPackagingCost > 0 || totalOverheadCost > 0) && (
              <div className="mt-2 pt-2 border-t space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Materiais:</span>
                  <span className="font-medium">R$ {totalMaterialCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Embalagens:</span>
                  <span className="font-medium">R$ {totalPackagingCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Overhead:</span>
                  <span className="font-medium">R$ {totalOverheadCost.toFixed(2)}</span>
                </div>
              </div>
            )}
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
            <div className="space-y-4">
              {filteredStockItems.map((item: StockItem) => {
                const percentage = item.maxQuantity ? (item.quantity / item.maxQuantity) * 100 : 0;

                return (
                  <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{item.product?.name || `Produto ID: ${item.productId}`}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.location ? `Localização: ${item.location}` : 'Localização não especificada'}
                          </p>
                        </div>
                        <Badge variant={getStatusBadge(item)}>
                          {getStatusText(item)}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Estoque atual: <span className={getStatusColor(item)}>{item.quantity}</span></span>
                          <span>Mín: {item.minQuantity} | Máx: {item.maxQuantity || 'N/A'}</span>
                        </div>
                        {item.maxQuantity && (
                          <Progress
                            value={percentage}
                            className="h-2"
                          />
                        )}
                        {(item.unitCost !== undefined || item.totalCost !== undefined) && (
                          <div className="pt-2 border-t space-y-2">
                            <div className="flex justify-between text-sm">
                              <div>
                                {item.unitCost !== undefined && (
                                  <span className="text-muted-foreground">
                                    Custo unitário: <span className="font-medium text-blue-600">R$ {item.unitCost.toFixed(4)}</span>
                                  </span>
                                )}
                              </div>
                              <div>
                                {item.totalCost !== undefined && (
                                  <span className="text-muted-foreground">
                                    Custo total: <span className="font-medium text-blue-600">R$ {item.totalCost.toFixed(2)}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                            {item.costBreakdown && (
                              <div className="text-xs space-y-1 pt-1 bg-gray-50 p-2 rounded">
                                <div className="font-medium text-gray-700 mb-1">Breakdown de Custos (por unidade):</div>
                                {item.costBreakdown.unitMaterialCost !== undefined && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Materiais:</span>
                                    <span className="font-medium">R$ {item.costBreakdown.unitMaterialCost.toFixed(4)}</span>
                                  </div>
                                )}
                                {item.costBreakdown.unitPackagingCost !== undefined && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Embalagem:</span>
                                    <span className="font-medium">R$ {item.costBreakdown.unitPackagingCost.toFixed(4)}</span>
                                  </div>
                                )}
                                {item.costBreakdown.unitOverheadCost !== undefined && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Overhead:</span>
                                    <span className="font-medium">R$ {item.costBreakdown.unitOverheadCost.toFixed(4)}</span>
                                  </div>
                                )}
                                <div className="flex justify-between pt-1 border-t border-gray-200 mt-1">
                                  <span className="font-medium text-gray-700">Total (unidade):</span>
                                  <span className="font-bold text-blue-600">R$ {item.unitCost?.toFixed(4) || '0.0000'}</span>
                                </div>
                                {item.quantity > 0 && (
                                  <div className="flex justify-between pt-1 border-t border-gray-200 mt-1">
                                    <span className="font-medium text-gray-700">Total (estoque):</span>
                                    <span className="font-bold text-blue-600">R$ {item.totalCost?.toFixed(2) || '0.00'}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground">
                        Última atualização: {new Date(item.updatedAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>

                    <div className="ml-4 flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewStock(item.id)}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditStock(item)}
                        disabled={isUpdating}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteStock(item.id)}
                        disabled={isDeleting}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!isLoading && filteredStockItems.length === 0 && stockItems.length > 0 && (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Nenhum item encontrado</h3>
              <p className="text-muted-foreground">
                Tente ajustar os termos de busca
              </p>
            </div>
          )}

          {!isLoading && stockItems.length === 0 && (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Nenhum item em estoque</h3>
              <p className="text-muted-foreground">
                Comece adicionando produtos ao seu estoque
              </p>
              <Button onClick={handleCreateStock} className="mt-4">
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Primeiro Item
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modais */}
      <StockModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingStock(null);
        }}
        onSave={handleSaveStock}
        stock={editingStock}
        isLoading={isCreating || isUpdating}
      />

      <ViewStockModal
        isOpen={!!viewStockId}
        onClose={handleCloseViewModal}
        stockId={viewStockId}
      />

      <ConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        onClose={cancelDeleteStock}
        onConfirm={confirmDeleteStock}
        title="Excluir Item de Estoque"
        message="Tem certeza que deseja excluir este item de estoque? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        isLoading={isDeleting}
      />
    </div>
  );
}