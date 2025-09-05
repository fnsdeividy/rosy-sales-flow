import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersService, User, UsersFilters, CreateUserRequest, UpdateUserRequest } from '@/services/users.service';
import { toast } from 'sonner';

export function useUsers(filters: UsersFilters = {}) {
  const queryClient = useQueryClient();

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['users', filters],
    queryFn: () => usersService.getUsers(filters),
  });

  const createUserMutation = useMutation({
    mutationFn: (data: CreateUserRequest) => usersService.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Usuário criado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar usuário: ${error.message}`);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) =>
      usersService.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Usuário atualizado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar usuário: ${error.message}`);
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id: string) => usersService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Usuário excluído com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir usuário: ${error.message}`);
    },
  });

  const activateUserMutation = useMutation({
    mutationFn: (id: string) => usersService.activateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Usuário ativado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao ativar usuário: ${error.message}`);
    },
  });

  const deactivateUserMutation = useMutation({
    mutationFn: (id: string) => usersService.deactivateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Usuário desativado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao desativar usuário: ${error.message}`);
    },
  });

  const suspendUserMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      usersService.suspendUser(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Usuário suspenso com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao suspender usuário: ${error.message}`);
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (id: string) => usersService.resetPassword(id),
    onSuccess: () => {
      toast.success('Senha redefinida com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao redefinir senha: ${error.message}`);
    },
  });

  const getUsersByRole = useQuery({
    queryKey: ['users', 'role', filters],
    queryFn: () => usersService.getUsersByRole(filters.role!, filters),
    enabled: !!filters.role,
  });

  const getUsersByStore = useQuery({
    queryKey: ['users', 'store', filters],
    queryFn: () => usersService.getUsersByStore(filters.storeId!, filters),
    enabled: !!filters.storeId,
  });

  const getUserStatistics = useQuery({
    queryKey: ['users', 'statistics', filters],
    queryFn: () => usersService.getUserStatistics(filters),
  });

  return {
    users: Array.isArray(response?.data) ? response.data : [],
    total: Array.isArray(response?.data) ? response.data.length : 0,
    page: 1,
    totalPages: 1,
    isLoading,
    error,
    refetch,
    createUser: createUserMutation.mutateAsync,
    updateUser: (id: string, data: UpdateUserRequest) =>
      updateUserMutation.mutateAsync({ id, data }),
    deleteUser: deleteUserMutation.mutateAsync,
    activateUser: activateUserMutation.mutateAsync,
    deactivateUser: deactivateUserMutation.mutateAsync,
    suspendUser: (id: string, reason?: string) =>
      suspendUserMutation.mutateAsync({ id, reason }),
    resetPassword: resetPasswordMutation.mutateAsync,
    usersByRole: getUsersByRole.data?.data ?? [],
    usersByStore: getUsersByStore.data?.data ?? [],
    statistics: getUserStatistics.data?.data,
    isCreating: createUserMutation.isPending,
    isUpdating: updateUserMutation.isPending,
    isDeleting: deleteUserMutation.isPending,
    isActivating: activateUserMutation.isPending,
    isDeactivating: deactivateUserMutation.isPending,
    isSuspending: suspendUserMutation.isPending,
    isResettingPassword: resetPasswordMutation.isPending,
  };
}

export function useUserById(id: string) {
  const queryClient = useQueryClient();

  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['user', id],
    queryFn: () => usersService.getUserById(id),
    enabled: !!id,
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) =>
      usersService.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', id] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Usuário atualizado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar usuário: ${error.message}`);
    },
  });

  return {
    user: user?.data ?? null,
    isLoading,
    error,
    refetch,
    updateUser: (data: UpdateUserRequest) =>
      updateUserMutation.mutateAsync({ id, data }),
    isUpdating: updateUserMutation.isPending,
  };
}

export function useCurrentUser() {
  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => usersService.getCurrentUser(),
  });

  return {
    user: user?.data ?? null,
    isLoading,
    error,
    refresh: refetch,
  };
}