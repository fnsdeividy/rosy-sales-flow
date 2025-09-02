import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cashFlowService, Transaction, TransactionsFilters, CreateTransactionRequest, UpdateTransactionRequest, CashFlowSummary } from '@/services/cashflow.service';
import { toast } from 'sonner';

export function useCashFlow(filters: TransactionsFilters = {}) {
  const queryClient = useQueryClient();

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => cashFlowService.getTransactions(filters),
  });

  const createTransactionMutation = useMutation({
    mutationFn: cashFlowService.createTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      toast.success('Transação criada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar transação: ${error.message}`);
    },
  });

  const updateTransactionMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTransactionRequest }) =>
      cashFlowService.updateTransaction(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      toast.success('Transação atualizada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar transação: ${error.message}`);
    },
  });

  const deleteTransactionMutation = useMutation({
    mutationFn: cashFlowService.deleteTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      toast.success('Transação excluída com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir transação: ${error.message}`);
    },
  });

  const getTransactionsByCategory = useQuery({
    queryKey: ['transactions', 'category', filters],
    queryFn: () => cashFlowService.getTransactionsByCategory(filters.category!, filters),
    enabled: !!filters.category,
  });

  const getTransactionsByDateRange = useQuery({
    queryKey: ['transactions', 'date-range', filters],
    queryFn: () => cashFlowService.getTransactionsByDateRange(
      filters.startDate!,
      filters.endDate!,
      filters
    ),
    enabled: !!(filters.startDate && filters.endDate),
  });

  const getTransactionsByStore = useQuery({
    queryKey: ['transactions', 'store', filters],
    queryFn: () => cashFlowService.getTransactionsByStore(filters.storeId!, filters),
    enabled: !!filters.storeId,
  });

  const getCashFlowStatistics = useQuery({
    queryKey: ['transactions', 'statistics', filters],
    queryFn: () => cashFlowService.getCashFlowStatistics(filters),
  });

  const exportTransactions = useMutation({
    mutationFn: (exportFilters: TransactionsFilters) =>
      cashFlowService.exportTransactions(exportFilters),
    onSuccess: () => {
      toast.success('Transações exportadas com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao exportar transações: ${error.message}`);
    },
  });

  return {
    transactions: response?.data.transactions ?? [],
    total: response?.data.total ?? 0,
    page: response?.data.page ?? 1,
    totalPages: response?.data.totalPages ?? 1,
    isLoading,
    error,
    refetch,
    createTransaction: createTransactionMutation.mutateAsync,
    updateTransaction: (id: string, data: UpdateTransactionRequest) =>
      updateTransactionMutation.mutateAsync({ id, data }),
    deleteTransaction: deleteTransactionMutation.mutateAsync,
    transactionsByCategory: getTransactionsByCategory.data?.data ?? [],
    transactionsByDateRange: getTransactionsByDateRange.data?.data ?? [],
    transactionsByStore: getTransactionsByStore.data?.data ?? [],
    statistics: getCashFlowStatistics.data?.data,
    exportTransactions: exportTransactions.mutateAsync,
    isCreating: createTransactionMutation.isPending,
    isUpdating: updateTransactionMutation.isPending,
    isDeleting: deleteTransactionMutation.isPending,
    isExporting: exportTransactions.isPending,
  };
}

export function useTransactionById(id: string) {
  const queryClient = useQueryClient();

  const {
    data: transaction,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['transaction', id],
    queryFn: () => cashFlowService.getTransactionById(id),
    enabled: !!id,
  });

  const updateTransactionMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTransactionRequest }) =>
      cashFlowService.updateTransaction(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      toast.success('Transação atualizada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar transação: ${error.message}`);
    },
  });

  return {
    transaction: transaction?.data ?? null,
    isLoading,
    error,
    refetch,
    updateTransaction: (data: UpdateTransactionRequest) =>
      updateTransactionMutation.mutateAsync({ id, data }),
    isUpdating: updateTransactionMutation.isPending,
  };
}

export function useCashFlowSummary(filters: TransactionsFilters = {}) {
  const {
    data: summary,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['cashflow-summary', filters],
    queryFn: () => cashFlowService.getCashFlowSummary(filters),
  });

  return {
    summary: summary?.data ?? null,
    isLoading,
    error,
    refetch,
  };
}