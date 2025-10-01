import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customersService, Customer, CreateCustomerRequest, UpdateCustomerRequest, CustomerFilters, CustomerStatistics } from '@/services/customers.service';
import { useToast } from '@/hooks/use-toast';

export function useCustomers(page = 1, limit = 20, filters?: CustomerFilters) {
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['customers', page, limit, filters],
    queryFn: () => customersService.getAll(page, limit, filters),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  return {
    customers: query.data?.data.customers || [],
    total: query.data?.data.total || 0,
    totalPages: query.data?.data.totalPages || 0,
    currentPage: query.data?.data.currentPage || 1,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: ['customer', id],
    queryFn: () => customersService.getById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCustomerStatistics() {
  return useQuery({
    queryKey: ['customer-statistics'],
    queryFn: () => customersService.getStatistics(),
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

export function useCustomerOrders(customerId: string, page = 1, limit = 10) {
  return useQuery({
    queryKey: ['customer-orders', customerId, page, limit],
    queryFn: () => customersService.getCustomerOrders(customerId, page, limit),
    enabled: !!customerId,
    staleTime: 2 * 60 * 1000, // 2 minutos
  });
}

export function useCustomerMutations() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: (data: CreateCustomerRequest) => customersService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer-statistics'] });
      toast({
        title: 'Sucesso',
        description: 'Cliente criado com sucesso',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro',
        description: error.message || 'Erro ao criar cliente',
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCustomerRequest }) =>
      customersService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', id] });
      queryClient.invalidateQueries({ queryKey: ['customer-statistics'] });
      toast({
        title: 'Sucesso',
        description: 'Cliente atualizado com sucesso',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro',
        description: error.message || 'Erro ao atualizar cliente',
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => customersService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer-statistics'] });
      toast({
        title: 'Sucesso',
        description: 'Cliente excluído com sucesso',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro',
        description: error.message || 'Erro ao excluir cliente',
        variant: 'destructive',
      });
    },
  });

  const activateMutation = useMutation({
    mutationFn: (id: string) => customersService.activate(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', id] });
      queryClient.invalidateQueries({ queryKey: ['customer-statistics'] });
      toast({
        title: 'Sucesso',
        description: 'Cliente ativado com sucesso',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro',
        description: error.message || 'Erro ao ativar cliente',
        variant: 'destructive',
      });
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => customersService.deactivate(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', id] });
      queryClient.invalidateQueries({ queryKey: ['customer-statistics'] });
      toast({
        title: 'Sucesso',
        description: 'Cliente desativado com sucesso',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro',
        description: error.message || 'Erro ao desativar cliente',
        variant: 'destructive',
      });
    },
  });

  return {
    createCustomer: createMutation.mutate,
    updateCustomer: updateMutation.mutate,
    deleteCustomer: deleteMutation.mutate,
    activateCustomer: activateMutation.mutate,
    deactivateCustomer: deactivateMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isActivating: activateMutation.isPending,
    isDeactivating: deactivateMutation.isPending,
  };
}

export function useCustomerSearch() {
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchByName = async (name: string) => {
    if (!name.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await customersService.searchByName(name);
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error searching customers by name:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const searchByEmail = async (email: string) => {
    if (!email.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await customersService.searchByEmail(email);
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error searching customers by email:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const searchByPhone = async (phone: string) => {
    if (!phone.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await customersService.searchByPhone(phone);
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error searching customers by phone:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchResults([]);
  };

  return {
    searchResults,
    isSearching,
    searchByName,
    searchByEmail,
    searchByPhone,
    clearSearch,
  };
}
