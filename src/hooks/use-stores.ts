import { useState, useEffect, useCallback } from 'react';
import { storesService, Store, StoresFilters, StoresResponse, CreateStoreRequest, UpdateStoreRequest } from '@/services/stores.service';
import { useToast } from './use-toast';

export function useStores(filters: StoresFilters = {}) {
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { toast } = useToast();

  const fetchStores = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await storesService.getStores({ ...filters, page });
      setStores(response.data.stores);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar lojas';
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
    fetchStores();
  }, [fetchStores]);

  const createStore = useCallback(async (storeData: CreateStoreRequest): Promise<Store | null> => {
    try {
      const response = await storesService.createStore(storeData);
      toast({
        title: "Sucesso",
        description: "Loja criada com sucesso!",
      });
      await fetchStores(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar loja';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchStores, toast]);

  const updateStore = useCallback(async (id: string, storeData: UpdateStoreRequest): Promise<Store | null> => {
    try {
      const response = await storesService.updateStore(id, storeData);
      toast({
        title: "Sucesso",
        description: "Loja atualizada com sucesso!",
      });
      await fetchStores(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar loja';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchStores, toast]);

  const deleteStore = useCallback(async (id: string): Promise<boolean> => {
    try {
      await storesService.deleteStore(id);
      toast({
        title: "Sucesso",
        description: "Loja excluída com sucesso!",
      });
      await fetchStores(); // Recarregar lista
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao excluir loja';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  }, [fetchStores, toast]);

  const activateStore = useCallback(async (id: string): Promise<Store | null> => {
    try {
      const response = await storesService.activateStore(id);
      toast({
        title: "Sucesso",
        description: "Loja ativada com sucesso!",
      });
      await fetchStores(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao ativar loja';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchStores, toast]);

  const deactivateStore = useCallback(async (id: string): Promise<Store | null> => {
    try {
      const response = await storesService.deactivateStore(id);
      toast({
        title: "Sucesso",
        description: "Loja desativada com sucesso!",
      });
      await fetchStores(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao desativar loja';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchStores, toast]);

  const putStoreInMaintenance = useCallback(async (id: string, reason?: string): Promise<Store | null> => {
    try {
      const response = await storesService.putStoreInMaintenance(id, reason);
      toast({
        title: "Sucesso",
        description: "Loja colocada em manutenção!",
      });
      await fetchStores(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao colocar loja em manutenção';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchStores, toast]);

  const getStoreById = useCallback(async (id: string): Promise<Store | null> => {
    try {
      const response = await storesService.getStoreById(id);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar loja';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getStoresByCity = useCallback(async (city: string): Promise<Store[]> => {
    try {
      const response = await storesService.getStoresByCity(city);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar lojas da cidade';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getStoresByState = useCallback(async (state: string): Promise<Store[]> => {
    try {
      const response = await storesService.getStoresByState(state);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar lojas do estado';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getStoresByType = useCallback(async (type: string): Promise<Store[]> => {
    try {
      const response = await storesService.getStoresByType(type);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar lojas por tipo';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getStoresByManager = useCallback(async (managerId: string): Promise<Store[]> => {
    try {
      const response = await storesService.getStoresByManager(managerId);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar lojas do gerente';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getStoresNearby = useCallback(async (latitude: number, longitude: number, radiusKm: number = 10): Promise<Store[]> => {
    try {
      const response = await storesService.getStoresNearby(latitude, longitude, radiusKm);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar lojas próximas';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getStoresStatistics = useCallback(async () => {
    try {
      const response = await storesService.getStoresStatistics();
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
    fetchStores();
  }, [fetchStores]);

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
    stores,
    isLoading,
    error,
    total,
    page,
    totalPages,
    createStore,
    updateStore,
    deleteStore,
    activateStore,
    deactivateStore,
    putStoreInMaintenance,
    getStoreById,
    getStoresByCity,
    getStoresByState,
    getStoresByType,
    getStoresByManager,
    getStoresNearby,
    getStoresStatistics,
    refresh,
    nextPage,
    prevPage,
    goToPage,
    setPage,
  };
}

export function useStoreById(id: string) {
  const [store, setStore] = useState<Store | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchStore = useCallback(async () => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await storesService.getStoreById(id);
      setStore(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar loja';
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
    fetchStore();
  }, [fetchStore]);

  return {
    store,
    isLoading,
    error,
    refresh: fetchStore,
  };
}
