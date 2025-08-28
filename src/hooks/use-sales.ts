import { useState, useEffect, useCallback } from 'react';
import { salesService, Sale, SalesFilters, SalesResponse, CreateSaleRequest, UpdateSaleRequest } from '@/services/sales.service';
import { useToast } from './use-toast';

export function useSales(filters: SalesFilters = {}) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { toast } = useToast();

  const fetchSales = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await salesService.getSales({ ...filters, page });
      setSales(response.data.sales);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar vendas';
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
    fetchSales();
  }, [fetchSales]);

  const createSale = useCallback(async (saleData: CreateSaleRequest): Promise<Sale | null> => {
    try {
      const response = await salesService.createSale(saleData);
      toast({
        title: "Sucesso",
        description: "Venda criada com sucesso!",
      });
      await fetchSales(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar venda';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchSales, toast]);

  const updateSale = useCallback(async (id: string, saleData: UpdateSaleRequest): Promise<Sale | null> => {
    try {
      const response = await salesService.updateSale(id, saleData);
      toast({
        title: "Sucesso",
        description: "Venda atualizada com sucesso!",
      });
      await fetchSales(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar venda';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchSales, toast]);

  const deleteSale = useCallback(async (id: string): Promise<boolean> => {
    try {
      await salesService.deleteSale(id);
      toast({
        title: "Sucesso",
        description: "Venda excluída com sucesso!",
      });
      await fetchSales(); // Recarregar lista
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao excluir venda';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  }, [fetchSales, toast]);

  const cancelSale = useCallback(async (id: string, reason?: string): Promise<Sale | null> => {
    try {
      const response = await salesService.cancelSale(id, reason);
      toast({
        title: "Sucesso",
        description: "Venda cancelada com sucesso!",
      });
      await fetchSales(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao cancelar venda';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchSales, toast]);

  const refundSale = useCallback(async (id: string, amount: number, reason?: string): Promise<Sale | null> => {
    try {
      const response = await salesService.refundSale(id, amount, reason);
      toast({
        title: "Sucesso",
        description: "Reembolso processado com sucesso!",
      });
      await fetchSales(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao processar reembolso';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchSales, toast]);

  const getSaleById = useCallback(async (id: string): Promise<Sale | null> => {
    try {
      const response = await salesService.getSaleById(id);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar venda';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getSalesStatistics = useCallback(async (statsFilters: SalesFilters = {}) => {
    try {
      const response = await salesService.getSalesStatistics(statsFilters);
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

  const refresh = useCallback(() => {
    fetchSales();
  }, [fetchSales]);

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
    refundSale,
    getSaleById,
    getSalesStatistics,
    refresh,
    nextPage,
    prevPage,
    goToPage,
    setPage,
  };
}

export function useSaleById(id: string) {
  const [sale, setSale] = useState<Sale | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchSale = useCallback(async () => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await salesService.getSaleById(id);
      setSale(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar venda';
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
    fetchSale();
  }, [fetchSale]);

  return {
    sale,
    isLoading,
    error,
    refresh: fetchSale,
  };
}
