import { useState, useEffect, useCallback } from 'react';
import { usersService, User, UsersFilters, UsersResponse, CreateUserRequest, UpdateUserRequest } from '@/services/users.service';
import { useToast } from './use-toast';

export function useUsers(filters: UsersFilters = {}) {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { toast } = useToast();

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await usersService.getUsers({ ...filters, page });
      setUsers(response.data.users);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar usuários';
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
    fetchUsers();
  }, [fetchUsers]);

  const createUser = useCallback(async (userData: CreateUserRequest): Promise<User | null> => {
    try {
      const response = await usersService.createUser(userData);
      toast({
        title: "Sucesso",
        description: "Usuário criado com sucesso!",
      });
      await fetchUsers(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar usuário';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchUsers, toast]);

  const updateUser = useCallback(async (id: string, userData: UpdateUserRequest): Promise<User | null> => {
    try {
      const response = await usersService.updateUser(id, userData);
      toast({
        title: "Sucesso",
        description: "Usuário atualizado com sucesso!",
      });
      await fetchUsers(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar usuário';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchUsers, toast]);

  const deleteUser = useCallback(async (id: string): Promise<boolean> => {
    try {
      await usersService.deleteUser(id);
      toast({
        title: "Sucesso",
        description: "Usuário excluído com sucesso!",
      });
      await fetchUsers(); // Recarregar lista
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao excluir usuário';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  }, [fetchUsers, toast]);

  const activateUser = useCallback(async (id: string): Promise<User | null> => {
    try {
      const response = await usersService.activateUser(id);
      toast({
        title: "Sucesso",
        description: "Usuário ativado com sucesso!",
      });
      await fetchUsers(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao ativar usuário';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchUsers, toast]);

  const deactivateUser = useCallback(async (id: string): Promise<User | null> => {
    try {
      const response = await usersService.deactivateUser(id);
      toast({
        title: "Sucesso",
        description: "Usuário desativado com sucesso!",
      });
      await fetchUsers(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao desativar usuário';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchUsers, toast]);

  const suspendUser = useCallback(async (id: string, reason?: string): Promise<User | null> => {
    try {
      const response = await usersService.suspendUser(id, reason);
      toast({
        title: "Sucesso",
        description: "Usuário suspenso com sucesso!",
      });
      await fetchUsers(); // Recarregar lista
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao suspender usuário';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [fetchUsers, toast]);

  const resetPassword = useCallback(async (id: string): Promise<string | null> => {
    try {
      const response = await usersService.resetPassword(id);
      toast({
        title: "Sucesso",
        description: "Senha redefinida com sucesso!",
      });
      return response.data.temporaryPassword;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao redefinir senha';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getUserById = useCallback(async (id: string): Promise<User | null> => {
    try {
      const response = await usersService.getUserById(id);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar usuário';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  }, [toast]);

  const getUsersByStore = useCallback(async (storeId: string): Promise<User[]> => {
    try {
      const response = await usersService.getUsersByStore(storeId);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar usuários da loja';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getUsersByRole = useCallback(async (role: string): Promise<User[]> => {
    try {
      const response = await usersService.getUsersByRole(role);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar usuários por função';
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      return [];
    }
  }, [toast]);

  const getUsersStatistics = useCallback(async () => {
    try {
      const response = await usersService.getUsersStatistics();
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
    fetchUsers();
  }, [fetchUsers]);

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
    users,
    isLoading,
    error,
    total,
    page,
    totalPages,
    createUser,
    updateUser,
    deleteUser,
    activateUser,
    deactivateUser,
    suspendUser,
    resetPassword,
    getUserById,
    getUsersByStore,
    getUsersByRole,
    getUsersStatistics,
    refresh,
    nextPage,
    prevPage,
    goToPage,
    setPage,
  };
}

export function useUserById(id: string) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchUser = useCallback(async () => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await usersService.getUserById(id);
      setUser(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar usuário';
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
    fetchUser();
  }, [fetchUser]);

  return {
    user,
    isLoading,
    error,
    refresh: fetchUser,
  };
}

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchCurrentUser = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await usersService.getCurrentUser();
      setUser(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar usuário atual';
      setError(errorMessage);
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  return {
    user,
    isLoading,
    error,
    refresh: fetchCurrentUser,
  };
}
