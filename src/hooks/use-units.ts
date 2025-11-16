import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { unitsService, Unit, CreateUnitData, UpdateUnitData } from '@/services/units.service';
import { toast } from 'sonner';

export const useUnits = () => {
  const queryClient = useQueryClient();

  const {
    data: units = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['units'],
    queryFn: unitsService.getAll,
  });

  const createUnitMutation = useMutation({
    mutationFn: unitsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['units'] });
      toast.success('Unidade criada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar unidade: ${error.message}`);
    },
  });

  const updateUnitMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUnitData }) =>
      unitsService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['units'] });
      toast.success('Unidade atualizada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar unidade: ${error.message}`);
    },
  });

  const deleteUnitMutation = useMutation({
    mutationFn: unitsService.delete,
    onSuccess: (_, deletedId) => {
      console.log('Unidade deletada com sucesso, ID:', deletedId);
      queryClient.invalidateQueries({ queryKey: ['units'] });
      toast.success('Unidade excluída com sucesso!');
    },
    onError: (error: Error) => {
      console.error('Erro ao deletar unidade:', error);
      if (error.message.includes('não encontrada')) {
        toast.error('Unidade não encontrada ou já foi deletada');
        queryClient.invalidateQueries({ queryKey: ['units'] });
      } else {
        toast.error(`Erro ao excluir unidade: ${error.message}`);
      }
    },
  });

  const createUnit = (data: CreateUnitData) => {
    return createUnitMutation.mutateAsync(data);
  };

  const updateUnit = (id: string, data: UpdateUnitData) => {
    return updateUnitMutation.mutateAsync({ id, data });
  };

  const deleteUnit = (id: string) => {
    return deleteUnitMutation.mutateAsync(id);
  };

  // Helper para obter unidades ativas
  const activeUnits = units.filter(unit => unit.isActive);

  return {
    units,
    activeUnits,
    isLoading,
    error,
    refetch,
    createUnit,
    updateUnit,
    deleteUnit,
    isCreating: createUnitMutation.isPending,
    isUpdating: updateUnitMutation.isPending,
    isDeleting: deleteUnitMutation.isPending,
  };
};

export const useUnit = (id: string) => {
  const queryClient = useQueryClient();

  const {
    data: unit,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['unit', id],
    queryFn: () => unitsService.getById(id),
    enabled: !!id,
  });

  const updateUnitMutation = useMutation({
    mutationFn: (data: UpdateUnitData) => unitsService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unit', id] });
      queryClient.invalidateQueries({ queryKey: ['units'] });
      toast.success('Unidade atualizada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar unidade: ${error.message}`);
    },
  });

  const updateUnit = (data: UpdateUnitData) => {
    return updateUnitMutation.mutateAsync(data);
  };

  return {
    unit,
    isLoading,
    error,
    updateUnit,
    isUpdating: updateUnitMutation.isPending,
  };
};

