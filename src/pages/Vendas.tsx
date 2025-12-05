import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { safeToFixed } from "@/lib/number-utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, ShoppingCart, Edit, Trash2, Loader2, Eye, X } from "lucide-react";
import { useSales } from "@/hooks/use-sales";
import { useCustomers } from "@/hooks/use-customers";
import { Sale, CreateSaleRequest, UpdateSaleRequest } from "@/services/sales.service";
import { SaleModal } from "@/components/sales/SaleModal";
import { ViewSaleModal } from "@/components/sales/ViewSaleModal";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";

export function Vendas() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    saleId: string | null;
  }>({ isOpen: false, saleId: null });
  const [viewSaleId, setViewSaleId] = useState<string | null>(null);
  
  const { customers } = useCustomers(1, 100, { isActive: true });

  const {
    sales,
    isLoading,
    error,
    total,
    page,
    totalPages,
    createSale,
    updateSale,
    deleteSale,
    cancelSale,
    nextPage,
    prevPage,
    goToPage,
    refresh,
    isCreating,
    isUpdating,
    isDeleting
  } = useSales();

  // Filtrar vendas baseado no termo de busca e cliente selecionado
  const filteredSales = sales.filter((sale: Sale) => {
    const matchesSearch = sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.id.includes(searchTerm);
    
    if (selectedCustomerId) {
      const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
      if (selectedCustomer) {
        const customerFullName = `${selectedCustomer.firstName} ${selectedCustomer.lastName}`.toLowerCase().trim();
        const saleCustomerName = sale.customerName.toLowerCase().trim();
        // Comparar nomes completos ou apenas primeiro nome
        const matchesCustomer = saleCustomerName === customerFullName ||
          saleCustomerName.includes(selectedCustomer.firstName.toLowerCase()) ||
          saleCustomerName.includes(selectedCustomer.lastName.toLowerCase());
        return matchesSearch && matchesCustomer;
      }
    }
    
    return matchesSearch;
  });

  const handleDeleteSale = (id: string) => {
    setDeleteConfirmation({ isOpen: true, saleId: id });
  };

  const confirmDeleteSale = async () => {
    if (deleteConfirmation.saleId) {
      try {
        await deleteSale(deleteConfirmation.saleId);
        setDeleteConfirmation({ isOpen: false, saleId: null });
      } catch (error) {
        console.error("Erro ao excluir venda:", error);
      }
    }
  };

  const cancelDeleteSale = () => {
    setDeleteConfirmation({ isOpen: false, saleId: null });
  };

  const handleViewSale = (id: string) => {
    setViewSaleId(id);
  };

  const handleCloseViewModal = () => {
    setViewSaleId(null);
  };

  const handleStatusChange = async (saleId: string, newStatus: string) => {
    try {
      console.log(`Atualizando venda ${saleId} para status: ${newStatus}`);
      await updateSale(saleId, { status: newStatus as any });
      console.log('Status atualizado com sucesso');
      // A invalidação das queries já é feita automaticamente pelo hook
    } catch (error) {
      console.error("Erro ao atualizar status da venda:", error);
    }
  };



  const handleCreateSale = () => {
    setEditingSale(null);
    setIsModalOpen(true);
  };

  const handleEditSale = (sale: Sale) => {
    setEditingSale(sale);
    setIsModalOpen(true);
  };

  const handleSaveSale = async (data: CreateSaleRequest | UpdateSaleRequest) => {
    try {
      if (editingSale) {
        await updateSale(editingSale.id, data as UpdateSaleRequest);
      } else {
        await createSale(data as CreateSaleRequest);
      }
      setIsModalOpen(false);
      setEditingSale(null);
    } catch (error) {
      console.error("Erro ao salvar venda:", error);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSale(null);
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

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-destructive mb-4">Erro ao carregar vendas: {error}</p>
          <Button onClick={refresh}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Vendas</h2>
          <p className="text-muted-foreground">
            Gerencie suas vendas e pedidos
          </p>
        </div>
        <Button
          className="bg-gradient-primary hover:opacity-90"
          onClick={handleCreateSale}
        >
          <Plus className="mr-2 h-4 w-4" />
          Nova Venda
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Vendas
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
            <p className="text-xs text-muted-foreground">
              vendas realizadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Receita Total
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {safeToFixed(sales
                .filter(sale => sale.status === 'completed')
                .reduce((sum, sale) => sum + sale.total, 0), 2)}
            </div>
            <p className="text-xs text-muted-foreground">
              valor total das vendas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Vendas Pendentes
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {sales.filter(sale => sale.status === 'pending').length}
            </div>
            <p className="text-xs text-muted-foreground">
              aguardando confirmação
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>
            Encontre vendas específicas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por cliente ou ID da venda..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="w-64">
              <Select
                value={selectedCustomerId || "all"}
                onValueChange={(value) => setSelectedCustomerId(value === "all" ? null : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filtrar por cliente" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os clientes</SelectItem>
                  {customers.filter(customer => customer.id && customer.id.trim() !== '').map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.firstName} {customer.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedCustomerId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedCustomerId(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Carregando vendas...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSales.map((sale: Sale) => (
            <Card key={sale.id} className="transition-all hover:shadow-elegant">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">Venda #{sale.id}</CardTitle>
                    <CardDescription>
                      Cliente: {sale.customerName}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <Select
                        value={sale.status}
                        onValueChange={(value) => handleStatusChange(sale.id, value)}
                        disabled={isUpdating}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                              Pendente
                            </div>
                          </SelectItem>
                          <SelectItem value="completed">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-green-500"></div>
                              Concluída
                            </div>
                          </SelectItem>
                          <SelectItem value="cancelled">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-red-500"></div>
                              Cancelada
                            </div>
                          </SelectItem>
                          <SelectItem value="refunded">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                              Reembolsada
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <span className="text-lg font-bold text-primary">
                      R$ {safeToFixed(sale.total, 2)}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    Data: {new Date(sale.createdAt).toLocaleDateString('pt-BR')}
                  </div>

                  <div className="text-sm text-muted-foreground">
                    Método de Pagamento: {getPaymentMethodText(sale.paymentMethod)}
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium">Itens:</div>
                    {sale.items.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>{item.productName} x{item.quantity}</span>
                        <span>R$ {safeToFixed(item.price, 2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleViewSale(sale.id)}
                    >
                      <Eye className="mr-1 h-3 w-3" />
                      Visualizar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEditSale(sale)}
                    >
                      <Edit className="mr-1 h-3 w-3" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDeleteSale(sale.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredSales.length === 0 && (
        <div className="text-center py-12">
          <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhuma venda encontrada</h3>
          <p className="text-muted-foreground">
            {searchTerm ? "Tente ajustar os filtros de busca" : "Comece registrando sua primeira venda"}
          </p>
        </div>
      )}

      {/* Paginação */}
      {totalPages > 1 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Página {page} de {totalPages} ({total} vendas)
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={prevPage}
                  disabled={page === 1}
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={nextPage}
                  disabled={page === totalPages}
                >
                  Próxima
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modal de Venda */}
      <SaleModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveSale}
        sale={editingSale}
        isLoading={isCreating || isUpdating}
      />

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        onClose={cancelDeleteSale}
        onConfirm={confirmDeleteSale}
        title="Excluir Venda"
        description="Tem certeza que deseja excluir esta venda? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="destructive"
        isLoading={isDeleting}
      />

      {/* Modal de Visualização */}
      <ViewSaleModal
        isOpen={!!viewSaleId}
        onClose={handleCloseViewModal}
        saleId={viewSaleId}
      />
    </div>
  );
}
