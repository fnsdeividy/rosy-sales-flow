import { useState, useEffect, useCallback } from 'react';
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

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await invoicesService.getInvoices({ ...filters, page });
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
  }, [filters, page, toast]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const createInvoice = useCallback(async (invoiceData: CreateInvoiceRequest): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.createInvoice(invoiceData);
      toast({
        title: "Sucesso",
        description: "Nota fiscal criada com sucesso!",
      });
      await fetchInvoices(); // Recarregar lista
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
  }, [fetchInvoices, toast]);

  const updateInvoice = useCallback(async (id: string, invoiceData: UpdateInvoiceRequest): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.updateInvoice(id, invoiceData);
      toast({
        title: "Sucesso",
        description: "Nota fiscal atualizada com sucesso!",
      });
      await fetchInvoices(); // Recarregar lista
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
  }, [fetchInvoices, toast]);

  const deleteInvoice = useCallback(async (id: string): Promise<boolean> => {
    try {
      await invoicesService.deleteInvoice(id);
      toast({
        title: "Sucesso",
        description: "Nota fiscal excluída com sucesso!",
      });
      await fetchInvoices(); // Recarregar lista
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
  }, [fetchInvoices, toast]);

  const issueInvoice = useCallback(async (id: string): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.issueInvoice(id);
      toast({
        title: "Sucesso",
        description: "Nota fiscal emitida com sucesso!",
      });
      await fetchInvoices(); // Recarregar lista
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
  }, [fetchInvoices, toast]);

  const sendInvoice = useCallback(async (id: string, email?: string): Promise<boolean> => {
    try {
      await invoicesService.sendInvoice(id, email);
      toast({
        title: "Sucesso",
        description: "Nota fiscal enviada com sucesso!",
      });
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao enviar nota fiscal';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  }, [toast]);

  const cancelInvoice = useCallback(async (id: string, reason?: string): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.cancelInvoice(id, reason);
      toast({
        title: "Sucesso",
        description: "Nota fiscal cancelada com sucesso!",
      });
      await fetchInvoices(); // Recarregar lista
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
  }, [fetchInvoices, toast]);

  const markAsPaid = useCallback(async (id: string, paymentDate?: string): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.markAsPaid(id, paymentDate);
      toast({
        title: "Sucesso",
        description: "Nota fiscal marcada como paga!",
      });
      await fetchInvoices(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao marcar nota fiscal como paga';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchInvoices, toast]);

  const downloadInvoice = useCallback(async (id: string, format: 'pdf' | 'xml' = 'pdf'): Promise<string | null> => {
    try {
      const response = await invoicesService.downloadInvoice(id, format);
      return response.data.downloadUrl;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao baixar nota fiscal';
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

  const getInvoiceByNumber = useCallback(async (number: string, series?: string): Promise<Invoice | null> => {
    try {
      const response = await invoicesService.getInvoiceByNumber(number, series);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar nota fiscal por número';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getInvoicesByCustomer = useCallback(async (customerDocument: string): Promise<Invoice[]> => {
    try {
      const response = await invoicesService.getInvoicesByCustomer(customerDocument);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais do cliente';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getInvoicesByStore = useCallback(async (storeId: string): Promise<Invoice[]> => {
    try {
      const response = await invoicesService.getInvoicesByStore(storeId);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais da loja';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getInvoicesByUser = useCallback(async (userId: string): Promise<Invoice[]> => {
    try {
      const response = await invoicesService.getInvoicesByUser(userId);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais do usuário';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getInvoicesByDateRange = useCallback(async (startDate: string, endDate: string): Promise<Invoice[]> => {
    try {
      const response = await invoicesService.getInvoicesByDateRange(startDate, endDate);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais por período';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getInvoicesByStatus = useCallback(async (status: string): Promise<Invoice[]> => {
    try {
      const response = await invoicesService.getInvoicesByStatus(status);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais por status';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getInvoicesStatistics = useCallback(async (statsFilters: InvoicesFilters = {}) => {
    try {
      const response = await invoicesService.getInvoicesStatistics(statsFilters);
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
    fetchInvoices();
  }, [fetchInvoices]);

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
    sendInvoice,
    cancelInvoice,
    markAsPaid,
    downloadInvoice,
    getInvoiceById,
    getInvoiceByNumber,
    getInvoicesByCustomer,
    getInvoicesByStore,
    getInvoicesByUser,
    getInvoicesByDateRange,
    getInvoicesByStatus,
    getInvoicesStatistics,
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
