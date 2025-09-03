import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cashFlowService, Transaction, TransactionsFilters, CreateTransactionRequest, UpdateTransactionRequest, CashFlowSummary } from '@/services/cashflow.service';
import { toast } from 'sonner';

export function useCashFlow() {
  const queryClient = useQueryClient();

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => cashFlowService.getTransactions(),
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

  const createTransaction = (data: CreateTransactionRequest) => {
    return createTransactionMutation.mutateAsync(data);
  };

  const updateTransaction = (id: string, data: UpdateTransactionRequest) => {
    return updateTransactionMutation.mutateAsync({ id, data });
  };

  const deleteTransaction = (id: string) => {
    return deleteTransactionMutation.mutateAsync(id);
  };

  return {
    transactions: response?.data?.transactions ?? [],
    total: response?.data?.total ?? 0,
    page: response?.data?.page ?? 1,
    totalPages: response?.data?.totalPages ?? 1,
    isLoading,
    error,
    refetch,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    isCreating: createTransactionMutation.isPending,
    isUpdating: updateTransactionMutation.isPending,
    isDeleting: deleteTransactionMutation.isPending,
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