import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getFixedCostsService, FixedCost, CreateFixedCostRequest, UpdateFixedCostRequest, FixedCostsFilters, CostSummary } from '@/services/fixed-costs.service';
import { useToast } from '@/hooks/use-toast';

export function useFixedCosts(filters: FixedCostsFilters = {}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Obter instância do serviço
  const fixedCostsService = getFixedCostsService();

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['fixed-costs', filters],
    queryFn: () => fixedCostsService.getFixedCosts(filters),
  });

  const createCostMutation = useMutation({
    mutationFn: (data: CreateFixedCostRequest) => fixedCostsService.createFixedCost(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixed-costs'] });
      queryClient.invalidateQueries({ queryKey: ['costs-summary'] });
      toast({
        title: 'Sucesso',
        description: 'Custo fixo criado com sucesso!',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: `Erro ao criar custo: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  const updateCostMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateFixedCostRequest }) =>
      fixedCostsService.updateFixedCost(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixed-costs'] });
      queryClient.invalidateQueries({ queryKey: ['costs-summary'] });
      toast({
        title: 'Sucesso',
        description: 'Custo fixo atualizado com sucesso!',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: `Erro ao atualizar custo: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  const deleteCostMutation = useMutation({
    mutationFn: (id: string) => fixedCostsService.deleteFixedCost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixed-costs'] });
      queryClient.invalidateQueries({ queryKey: ['costs-summary'] });
      toast({
        title: 'Sucesso',
        description: 'Custo fixo excluído com sucesso!',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: `Erro ao excluir custo: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: (id: string) => fixedCostsService.toggleCostStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixed-costs'] });
      queryClient.invalidateQueries({ queryKey: ['costs-summary'] });
      toast({
        title: 'Sucesso',
        description: 'Status do custo alterado com sucesso!',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro',
        description: `Erro ao alterar status: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  const createCost = (data: CreateFixedCostRequest) => {
    return createCostMutation.mutateAsync(data);
  };

  const updateCost = (id: string, data: UpdateFixedCostRequest) => {
    return updateCostMutation.mutateAsync({ id, data });
  };

  const deleteCost = (id: string) => {
    return deleteCostMutation.mutateAsync(id);
  };

  const toggleStatus = (id: string) => {
    return toggleStatusMutation.mutateAsync(id);
  };

  return {
    fixedCosts: response?.data ?? [],
    isLoading,
    error,
    refetch,
    createCost,
    updateCost,
    deleteCost,
    toggleStatus,
    isCreating: createCostMutation.isPending,
    isUpdating: updateCostMutation.isPending,
    isDeleting: deleteCostMutation.isPending,
    isToggling: toggleStatusMutation.isPending,
  };
}

export function useCostsSummary(filters: FixedCostsFilters = {}) {
  // Obter instância do serviço
  const fixedCostsService = getFixedCostsService();

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['costs-summary', filters],
    queryFn: () => fixedCostsService.getCostsSummary(filters),
  });

  return {
    summary: response?.data ?? null,
    isLoading,
    error,
    refetch,
  };
}

export function useFixedCost(id: string) {
  // Obter instância do serviço
  const fixedCostsService = getFixedCostsService();

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['fixed-cost', id],
    queryFn: () => fixedCostsService.getFixedCostById(id),
    enabled: !!id,
  });

  return {
    cost: response?.data ?? null,
    isLoading,
    error,
    refetch,
  };
}
