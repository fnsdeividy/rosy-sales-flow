import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { salesService, Sale, SalesFilters, CreateSaleRequest, UpdateSaleRequest } from '@/services/sales.service';
import { toast } from 'sonner';

export function useSales(filters: SalesFilters = {}) {
  const queryClient = useQueryClient();

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['sales', filters],
    queryFn: () => salesService.getSales(filters),
  });

  const nextPage = () => {
    if (response?.data.page < response?.data.totalPages) {
      // Implementar navegação para próxima página
      console.log('Next page');
    }
  };

  const prevPage = () => {
    if (response?.data.page > 1) {
      // Implementar navegação para página anterior
      console.log('Previous page');
    }
  };

  const goToPage = (page: number) => {
    // Implementar navegação para página específica
    console.log('Go to page:', page);
  };

  const refresh = () => {
    refetch();
  };

  const createSaleMutation = useMutation({
    mutationFn: (data: CreateSaleRequest) => salesService.createSale(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      toast.success('Venda criada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar venda: ${error.message}`);
    },
  });

  const updateSaleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSaleRequest }) =>
      salesService.updateSale(id, data),
    onSuccess: () => {
      // Invalidar todas as queries relacionadas a vendas
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['sale'] });
      toast.success('Venda atualizada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar venda: ${error.message}`);
    },
  });

  const deleteSaleMutation = useMutation({
    mutationFn: (id: string) => salesService.deleteSale(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      toast.success('Venda excluída com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir venda: ${error.message}`);
    },
  });

  const cancelSaleMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      salesService.cancelSale(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      toast.success('Venda cancelada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao cancelar venda: ${error.message}`);
    },
  });

  const refundSaleMutation = useMutation({
    mutationFn: ({ id, amount, reason }: { id: string; amount: number; reason?: string }) =>
      salesService.refundSale(id, amount, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      toast.success('Reembolso processado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao processar reembolso: ${error.message}`);
    },
  });

  return {
    sales: response?.data.sales ?? [],
    total: response?.data.total ?? 0,
    page: response?.data.page ?? 1,
    totalPages: response?.data.totalPages ?? 1,
    isLoading,
    error: error?.message || null,
    refetch,
    nextPage,
    prevPage,
    goToPage,
    refresh,
    createSale: createSaleMutation.mutateAsync,
    updateSale: (id: string, data: UpdateSaleRequest) =>
      updateSaleMutation.mutateAsync({ id, data }),
    deleteSale: deleteSaleMutation.mutateAsync,
    cancelSale: (id: string, reason?: string) =>
      cancelSaleMutation.mutateAsync({ id, reason }),
    refundSale: (id: string, amount: number, reason?: string) =>
      refundSaleMutation.mutateAsync({ id, amount, reason }),
    isCreating: createSaleMutation.isPending,
    isUpdating: updateSaleMutation.isPending,
    isDeleting: deleteSaleMutation.isPending,
    isCanceling: cancelSaleMutation.isPending,
    isRefunding: refundSaleMutation.isPending,
  };
}

export function useSaleById(id: string) {
  const queryClient = useQueryClient();

  const {
    data: sale,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['sale', id],
    queryFn: () => salesService.getSaleById(id),
    enabled: !!id,
  });

  const updateSaleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSaleRequest }) =>
      salesService.updateSale(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sale', id] });
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      toast.success('Venda atualizada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar venda: ${error.message}`);
    },
  });

  return {
    sale: sale?.data ?? null,
    isLoading,
    error,
    refetch,
    updateSale: (data: UpdateSaleRequest) =>
      updateSaleMutation.mutateAsync({ id, data }),
    isUpdating: updateSaleMutation.isPending,
  };
}