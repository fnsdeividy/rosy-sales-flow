import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { stockService, StockItem, CreateStockData, UpdateStockData } from '@/services/stock.service';
import { toast } from 'sonner';

export const useStock = () => {
  const queryClient = useQueryClient();

  const {
    data: stockItems = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['stock'],
    queryFn: stockService.getAll,
  });

  const createStockMutation = useMutation({
    mutationFn: stockService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock'] });
      toast.success('Item de estoque criado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar item de estoque: ${error.message}`);
    },
  });

  const updateStockMutation = useMutation({
    mutationFn: stockService.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock'] });
      toast.success('Item de estoque atualizado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar item de estoque: ${error.message}`);
    },
  });

  const deleteStockMutation = useMutation({
    mutationFn: stockService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock'] });
      toast.success('Item de estoque excluído com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir item de estoque: ${error.message}`);
    },
  });

  const createStock = (data: CreateStockData) => {
    return createStockMutation.mutateAsync(data);
  };

  const updateStock = (data: UpdateStockData) => {
    return updateStockMutation.mutateAsync(data);
  };

  const deleteStock = (id: string) => {
    return deleteStockMutation.mutateAsync(id);
  };

  return {
    stockItems,
    isLoading,
    error,
    refetch,
    createStock,
    updateStock,
    deleteStock,
    isCreating: createStockMutation.isPending,
    isUpdating: updateStockMutation.isPending,
    isDeleting: deleteStockMutation.isPending,
  };
};

export const useStockByStore = (storeId: string) => {
  const queryClient = useQueryClient();

  const {
    data: stockItems = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['stock', 'store', storeId],
    queryFn: () => stockService.getByStore(storeId),
    enabled: !!storeId,
  });

  return {
    stockItems,
    isLoading,
    error,
    refetch,
  };
};

export const useLowStock = (storeId?: string) => {
  const {
    data: lowStockItems = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['stock', 'low-stock', storeId],
    queryFn: () => stockService.getLowStock(storeId),
  });

  return {
    lowStockItems,
    isLoading,
    error,
    refetch,
  };
};

export const useStockById = (id: string) => {
  const {
    data: stock,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['stock', id],
    queryFn: () => stockService.getById(id),
    enabled: !!id,
  });

  return {
    stock,
    isLoading,
    error,
    refetch,
  };
};

export const useStockByProduct = (productId: string) => {
  const {
    data: stockItems = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['stock', 'product', productId],
    queryFn: () => stockService.getByProduct(productId),
    enabled: !!productId,
  });

  return {
    stockItems,
    isLoading,
    error,
    refetch,
  };
}; 