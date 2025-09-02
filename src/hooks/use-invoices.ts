import { useState, useEffect, useCallback, useRef } from 'react';
import { invoicesService, Invoice, InvoicesFilters, InvoicesResponse, CreateInvoiceRequest, UpdateInvoiceRequest } from '@/services/invoices.service';
import { useToast } from './use-toast';

export function useInvoices(filters: InvoicesFilters = {}) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { toast } = useToast();

  // Usar useRef para evitar recriação da função fetchInvoices
  const fetchInvoicesRef = useRef<() => Promise<void>>();

  // Usar useRef para armazenar valores estáveis
  const filtersRef = useRef(filters);
  const pageRef = useRef(page);

  // Atualizar refs quando valores mudarem
  filtersRef.current = filters;
  pageRef.current = page;

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await invoicesService.getInvoices({ ...filtersRef.current, page: pageRef.current });
      setInvoices(response.data.invoices);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais';
      setError(errorMessage);
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, []); // Sem dependências

  // Armazenar a referência da função
  fetchInvoicesRef.current = fetchInvoices;

  useEffect(() => {
    // Usar a referência atual para evitar dependências circulares
    if (fetchInvoicesRef.current) {
      fetchInvoicesRef.current();
    }
  }, [page, filters]); // Apenas dependências reais

  const createInvoice = useCallback(async (invoiceData: CreateInvoiceRequest): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.createInvoice(invoiceData);
      toast({
        title: "Sucesso",
        description: "Nota fiscal criada com sucesso!",
      });
      // Usar a referência atual
      if (fetchInvoicesRef.current) {
        await fetchInvoicesRef.current();
      }
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar nota fiscal';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const updateInvoice = useCallback(async (id: string, invoiceData: UpdateInvoiceRequest): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.updateInvoice(id, invoiceData);
      toast({
        title: "Sucesso",
        description: "Nota fiscal atualizada com sucesso!",
      });
      // Usar a referência atual
      if (fetchInvoicesRef.current) {
        await fetchInvoicesRef.current();
      }
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar nota fiscal';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const deleteInvoice = useCallback(async (id: string): Promise<boolean> => {
    try {
      await invoicesService.deleteInvoice(id);
      toast({
        title: "Sucesso",
        description: "Nota fiscal excluída com sucesso!",
      });
      // Usar a referência atual
      if (fetchInvoicesRef.current) {
        await fetchInvoicesRef.current();
      }
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao excluir nota fiscal';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  }, [toast]);

  const issueInvoice = useCallback(async (id: string): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.issueInvoice(id);
      toast({
        title: "Sucesso",
        description: "Nota fiscal emitida com sucesso!",
      });
      // Usar a referência atual
      if (fetchInvoicesRef.current) {
        await fetchInvoicesRef.current();
      }
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao emitir nota fiscal';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const cancelInvoice = useCallback(async (id: string, reason?: string): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.cancelInvoice(id, reason);
      toast({
        title: "Sucesso",
        description: "Nota fiscal cancelada com sucesso!",
      });
      // Usar a referência atual
      if (fetchInvoicesRef.current) {
        await fetchInvoicesRef.current();
      }
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao cancelar nota fiscal';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getInvoiceById = useCallback(async (id: string): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.getInvoiceById(id);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar nota fiscal';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getInvoiceByNumber = useCallback(async (invoiceNumber: string): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.getInvoiceByNumber(invoiceNumber);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar nota fiscal';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getInvoicesByCustomer = useCallback(async (customerId: string, customerFilters: InvoicesFilters = {}): Promise<Invoice[] | null> => {
    try {
      const response = await invoicesService.getInvoicesByCustomer(customerId, customerFilters);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais do cliente';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getInvoicesByStore = useCallback(async (storeId: string, storeFilters: InvoicesFilters = {}): Promise<Invoice[] | null> => {
    try {
      const response = await invoicesService.getInvoicesByStore(storeId, storeFilters);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais da loja';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getInvoicesByDateRange = useCallback(async (startDate: string, endDate: string, dateFilters: InvoicesFilters = {}): Promise<Invoice[] | null> => {
    try {
      const response = await invoicesService.getInvoicesByDateRange(startDate, endDate, dateFilters);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais por período';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getInvoicesByStatus = useCallback(async (status: string, statusFilters: InvoicesFilters = {}): Promise<Invoice[] | null> => {
    try {
      const response = await invoicesService.getInvoicesByStatus(status, statusFilters);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais por status';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getInvoiceStatistics = useCallback(async (statsFilters: InvoicesFilters = {}): Promise<any | null> => {
    try {
      const response = await invoicesService.getInvoiceStatistics(statsFilters);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar estatísticas das notas fiscais';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const exportInvoices = useCallback(async (exportFilters: InvoicesFilters = {}): Promise<any | null> => {
    try {
      const response = await invoicesService.exportInvoices(exportFilters);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao exportar notas fiscais';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const refresh = useCallback(() => {
    if (fetchInvoicesRef.current) {
      fetchInvoicesRef.current();
    }
  }, []);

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
    invoices,
    isLoading,
    error,
    total,
    page,
    totalPages,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    issueInvoice,
    cancelInvoice,
    getInvoiceById,
    getInvoiceByNumber,
    getInvoicesByCustomer,
    getInvoicesByStore,
    getInvoicesByDateRange,
    getInvoicesByStatus,
    getInvoiceStatistics,
    exportInvoices,
    refresh,
    nextPage,
    prevPage,
    goToPage,
    setPage,
  };
}

export function useInvoiceById(id: string) {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchInvoice = useCallback(async () => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await invoicesService.getInvoiceById(id);
      setInvoice(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar nota fiscal';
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
    fetchInvoice();
  }, [fetchInvoice]);

  return {
    invoice,
    isLoading,
    error,
    refresh: fetchInvoice,
  };
}
