import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storesService, Store, StoresFilters, CreateStoreRequest, UpdateStoreRequest } from '@/services/stores.service';
import { toast } from 'sonner';

export function useStores(filters: StoresFilters = {}) {
  const queryClient = useQueryClient();

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['stores', filters],
    queryFn: () => storesService.getStores(filters),
  });

  const createStoreMutation = useMutation({
    mutationFn: (data: CreateStoreRequest) => storesService.createStore(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('Loja criada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar loja: ${error.message}`);
    },
  });

  const updateStoreMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateStoreRequest }) =>
      storesService.updateStore(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('Loja atualizada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar loja: ${error.message}`);
    },
  });

  const deleteStoreMutation = useMutation({
    mutationFn: (id: string) => storesService.deleteStore(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('Loja excluída com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir loja: ${error.message}`);
    },
  });

  const activateStoreMutation = useMutation({
    mutationFn: (id: string) => storesService.activateStore(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('Loja ativada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao ativar loja: ${error.message}`);
    },
  });

  const deactivateStoreMutation = useMutation({
    mutationFn: (id: string) => storesService.deactivateStore(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('Loja desativada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao desativar loja: ${error.message}`);
    },
  });

  const putStoreInMaintenanceMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      storesService.putStoreInMaintenance(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('Loja colocada em manutenção!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao colocar loja em manutenção: ${error.message}`);
    },
  });

  const getStoreStatistics = useQuery({
    queryKey: ['stores', 'statistics', filters],
    queryFn: () => storesService.getStoreStatistics(filters),
  });

  return {
    stores: response?.data.stores ?? [],
    total: response?.data.total ?? 0,
    page: response?.data.page ?? 1,
    totalPages: response?.data.totalPages ?? 1,
    isLoading,
    error,
    refetch,
    createStore: createStoreMutation.mutateAsync,
    updateStore: (id: string, data: UpdateStoreRequest) =>
      updateStoreMutation.mutateAsync({ id, data }),
    deleteStore: deleteStoreMutation.mutateAsync,
    activateStore: activateStoreMutation.mutateAsync,
    deactivateStore: deactivateStoreMutation.mutateAsync,
    putStoreInMaintenance: (id: string, reason?: string) =>
      putStoreInMaintenanceMutation.mutateAsync({ id, reason }),
    statistics: getStoreStatistics.data?.data,
    isCreating: createStoreMutation.isPending,
    isUpdating: updateStoreMutation.isPending,
    isDeleting: deleteStoreMutation.isPending,
    isActivating: activateStoreMutation.isPending,
    isDeactivating: deactivateStoreMutation.isPending,
    isMaintenanceUpdating: putStoreInMaintenanceMutation.isPending,
  };
}

export function useStoreById(id: string) {
  const queryClient = useQueryClient();

  const {
    data: store,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['store', id],
    queryFn: () => storesService.getStoreById(id),
    enabled: !!id,
  });

  const updateStoreMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateStoreRequest }) =>
      storesService.updateStore(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['store', id] });
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('Loja atualizada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar loja: ${error.message}`);
    },
  });

  return {
    store: store?.data ?? null,
    isLoading,
    error,
    refetch,
    updateStore: (data: UpdateStoreRequest) =>
      updateStoreMutation.mutateAsync({ id, data }),
    isUpdating: updateStoreMutation.isPending,
  };
}