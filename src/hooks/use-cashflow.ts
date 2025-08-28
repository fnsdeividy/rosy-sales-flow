import { useState, useEffect, useCallback } from 'react';
import { cashFlowService, Transaction, TransactionsFilters, TransactionsResponse, CreateTransactionRequest, UpdateTransactionRequest, CashFlowSummary } from '@/services/cashflow.service';
import { useToast } from './use-toast';

export function useCashFlow(filters: TransactionsFilters = {}) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { toast } = useToast();

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await cashFlowService.getTransactions({ ...filters, page });
      setTransactions(response.data.transactions);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar transações';
      setError(errorMessage);
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [filters, page, toast]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const createTransaction = useCallback(async (transactionData: CreateTransactionRequest): Promise<Transaction | null> => {
    try {
      const response = await cashFlowService.createTransaction(transactionData);
      toast({
        title: "Sucesso",
        description: "Transação criada com sucesso!",
      });
      await fetchTransactions(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar transação';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchTransactions, toast]);

  const updateTransaction = useCallback(async (id: string, transactionData: UpdateTransactionRequest): Promise<Transaction | null> => {
    try {
      const response = await cashFlowService.updateTransaction(id, transactionData);
      toast({
        title: "Sucesso",
        description: "Transação atualizada com sucesso!",
      });
      await fetchTransactions(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar transação';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchTransactions, toast]);

  const deleteTransaction = useCallback(async (id: string): Promise<boolean> => {
    try {
      await cashFlowService.deleteTransaction(id);
      toast({
        title: "Sucesso",
        description: "Transação excluída com sucesso!",
      });
      await fetchTransactions(); // Recarregar lista
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao excluir transação';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  }, [fetchTransactions, toast]);

  const getTransactionById = useCallback(async (id: string): Promise<Transaction | null> => {
    try {
      const response = await cashFlowService.getTransactionById(id);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar transação';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getTransactionsByDateRange = useCallback(async (startDate: string, endDate: string): Promise<Transaction[]> => {
    try {
      const response = await cashFlowService.getTransactionsByDateRange(startDate, endDate);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar transações por período';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getTransactionsByCategory = useCallback(async (category: string): Promise<Transaction[]> => {
    try {
      const response = await cashFlowService.getTransactionsByCategory(category);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar transações por categoria';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getTransactionsByStore = useCallback(async (storeId: string): Promise<Transaction[]> => {
    try {
      const response = await cashFlowService.getTransactionsByStore(storeId);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar transações da loja';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getTransactionsByUser = useCallback(async (userId: string): Promise<Transaction[]> => {
    try {
      const response = await cashFlowService.getTransactionsByUser(userId);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar transações do usuário';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getCashFlowSummary = useCallback(async (summaryFilters: TransactionsFilters = {}) => {
    try {
      const response = await cashFlowService.getCashFlowSummary(summaryFilters);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar resumo do fluxo de caixa';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getCashFlowByPeriod = useCallback(async (period: 'daily' | 'weekly' | 'monthly' | 'yearly', startDate: string, endDate: string): Promise<CashFlowSummary | null> => {
    try {
      const response = await cashFlowService.getCashFlowByPeriod(period, startDate, endDate);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar fluxo de caixa por período';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getCategories = useCallback(async (): Promise<string[]> => {
    try {
      const response = await cashFlowService.getCategories();
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar categorias';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getCashFlowStatistics = useCallback(async (statsFilters: TransactionsFilters = {}) => {
    try {
      const response = await cashFlowService.getCashFlowStatistics(statsFilters);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar estatísticas';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const exportTransactions = useCallback(async (exportFilters: TransactionsFilters = {}, format: 'csv' | 'xlsx' = 'csv'): Promise<string | null> => {
    try {
      const response = await cashFlowService.exportTransactions(exportFilters, format);
      return response.data.downloadUrl;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao exportar transações';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const refresh = useCallback(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const nextPage = useCallback(() => {
    if (page < totalPages) {
      setPage(prev => prev + 1);
    }
  }, [page, totalPages]);

  const prevPage = useCallback(() => {
    if (page > 1) {
      setPage(prev => prev - 1);
    }
  }, [page]);

  const goToPage = useCallback((newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  }, [totalPages]);

  return {
    transactions,
    isLoading,
    error,
    total,
    page,
    totalPages,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionById,
    getTransactionsByDateRange,
    getTransactionsByCategory,
    getTransactionsByStore,
    getTransactionsByUser,
    getCashFlowSummary,
    getCashFlowByPeriod,
    getCategories,
    getCashFlowStatistics,
    exportTransactions,
    refresh,
    nextPage,
    prevPage,
    goToPage,
    setPage,
  };
}

export function useTransactionById(id: string) {
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchTransaction = useCallback(async () => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await cashFlowService.getTransactionById(id);
      setTransaction(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar transação';
      setError(errorMessage);
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    fetchTransaction();
  }, [fetchTransaction]);

  return {
    transaction,
    isLoading,
    error,
    refresh: fetchTransaction,
  };
}

export function useCashFlowSummary(filters: TransactionsFilters = {}) {
  const [summary, setSummary] = useState<CashFlowSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchSummary = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await cashFlowService.getCashFlowSummary(filters);
      setSummary(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar resumo do fluxo de caixa';
      setError(errorMessage);
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return {
    summary,
    isLoading,
    error,
    refresh: fetchSummary,
  };
}
