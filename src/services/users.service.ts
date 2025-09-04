import { apiService, ApiResponse } from './api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'user' | 'cashier';
  status: 'active' | 'inactive' | 'suspended';
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
  storeId?: string;
  permissions?: string[];
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'manager' | 'user' | 'cashier';
  storeId?: string;
  permissions?: string[];
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  role?: 'admin' | 'manager' | 'user' | 'cashier';
  status?: 'active' | 'inactive' | 'suspended';
  storeId?: string;
  permissions?: string[];
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UsersFilters {
  role?: string;
  status?: string;
  storeId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class UsersService {
  private readonly baseEndpoint = '/api/v1/users';

  async getUsers(filters: UsersFilters = {}): Promise<ApiResponse<UsersResponse>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = `${this.baseEndpoint}?${params.toString()}`;
    return apiService.get<UsersResponse>(endpoint);
  }

  async getUserById(id: string): Promise<ApiResponse<User>> {
    return apiService.get<User>(`${this.baseEndpoint}/${id}`);
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return apiService.get<User>(`${this.baseEndpoint}/me`);
  }

  async createUser(userData: CreateUserRequest): Promise<ApiResponse<User>> {
    // Converter name para firstName e lastName
    const nameParts = userData.name.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Criar objeto com apenas campos válidos para o backend
    const backendData = {
      email: userData.email,
      password: userData.password,
      firstName,
      lastName,
      phone: userData.phone || undefined,
    };

    return apiService.post<User>(this.baseEndpoint, backendData);
  }

  async updateUser(id: string, userData: UpdateUserRequest): Promise<ApiResponse<User>> {
    // Criar objeto com apenas campos válidos para o backend
    const backendData: any = {};

    // Adicionar campos válidos apenas se estiverem presentes
    if (userData.email !== undefined) {
      backendData.email = userData.email;
    }

    if (userData.name !== undefined) {
      const nameParts = userData.name.trim().split(' ');
      backendData.firstName = nameParts[0] || '';
      backendData.lastName = nameParts.slice(1).join(' ') || '';
    }

    if (userData.status !== undefined) {
      backendData.isActive = userData.status === 'active';
    }

    return apiService.put<User>(`${this.baseEndpoint}/${id}`, backendData);
  }

  async deleteUser(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${this.baseEndpoint}/${id}`);
  }

  async changePassword(id: string, passwordData: ChangePasswordRequest): Promise<ApiResponse<void>> {
    return apiService.patch<void>(`${this.baseEndpoint}/${id}/change-password`, passwordData);
  }

  async resetPassword(id: string): Promise<ApiResponse<{ temporaryPassword: string }>> {
    return apiService.patch<{ temporaryPassword: string }>(`${this.baseEndpoint}/${id}/reset-password`);
  }

  async activateUser(id: string): Promise<ApiResponse<User>> {
    return apiService.patch<User>(`${this.baseEndpoint}/${id}/activate`);
  }

  async deactivateUser(id: string): Promise<ApiResponse<User>> {
    return apiService.patch<User>(`${this.baseEndpoint}/${id}/deactivate`);
  }

  async suspendUser(id: string, reason?: string): Promise<ApiResponse<User>> {
    return apiService.patch<User>(`${this.baseEndpoint}/${id}/suspend`, { reason });
  }

  async getUsersByStore(storeId: string): Promise<ApiResponse<User[]>> {
    return apiService.get<User[]>(`${this.baseEndpoint}/by-store/${storeId}`);
  }

  async getUsersByRole(role: string): Promise<ApiResponse<User[]>> {
    return apiService.get<User[]>(`${this.baseEndpoint}/by-role/${role}`);
  }

  async getUserPermissions(id: string): Promise<ApiResponse<string[]>> {
    return apiService.get<string[]>(`${this.baseEndpoint}/${id}/permissions`);
  }

  async updateUserPermissions(id: string, permissions: string[]): Promise<ApiResponse<void>> {
    return apiService.patch<void>(`${this.baseEndpoint}/${id}/permissions`, { permissions });
  }

  async getUsersStatistics(): Promise<ApiResponse<{
    totalUsers: number;
    activeUsers: number;
    inactiveUsers: number;
    suspendedUsers: number;
    usersByRole: Record<string, number>;
    usersByStore: Record<string, number>;
  }>> {
    return apiService.get(`${this.baseEndpoint}/statistics`);
  }
}

export const usersService = new UsersService();
