import { apiService, ApiResponse } from './api';

export interface Store {
  id: string;
  name: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStoreRequest {
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email?: string;
  type: 'main' | 'branch' | 'kiosk';
  managerId?: string;
  openingHours?: Store['openingHours'];
  coordinates?: Store['coordinates'];
}

export interface UpdateStoreRequest {
  name?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  phone?: string;
  email?: string;
  status?: 'active' | 'inactive' | 'maintenance';
  type?: 'main' | 'branch' | 'kiosk';
  managerId?: string;
  openingHours?: Store['openingHours'];
  coordinates?: Store['coordinates'];
}

export interface StoresFilters {
  status?: string;
  type?: string;
  city?: string;
  state?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface StoresResponse {
  stores: Store[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class StoresService {
  private readonly baseEndpoint = '/stores';

  async getStores(filters: StoresFilters = {}): Promise<ApiResponse<StoresResponse>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = `${this.baseEndpoint}?${params.toString()}`;
    const response = await apiService.get<Store[]>(endpoint);

    // O backend retorna um array diretamente, vamos transformar para o formato esperado
    const stores = Array.isArray(response.data) ? response.data : [];
    return {
      data: {
        stores,
        total: stores.length,
        page: 1,
        limit: stores.length,
        totalPages: 1,
      },
      status: response.status,
    };
  }

  async getStoreById(id: string): Promise<ApiResponse<Store>> {
    return apiService.get<Store>(`${this.baseEndpoint}/${id}`);
  }

  async createStore(storeData: CreateStoreRequest): Promise<ApiResponse<Store>> {
    return apiService.post<Store>(this.baseEndpoint, storeData);
  }

  async updateStore(id: string, storeData: UpdateStoreRequest): Promise<ApiResponse<Store>> {
    return apiService.put<Store>(`${this.baseEndpoint}/${id}`, storeData);
  }

  async deleteStore(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${this.baseEndpoint}/${id}`);
  }

  async activateStore(id: string): Promise<ApiResponse<Store>> {
    return apiService.patch<Store>(`${this.baseEndpoint}/${id}/activate`);
  }

  async deactivateStore(id: string): Promise<ApiResponse<Store>> {
    return apiService.patch<Store>(`${this.baseEndpoint}/${id}/deactivate`);
  }

  async putStoreInMaintenance(id: string, reason?: string): Promise<ApiResponse<Store>> {
    return apiService.patch<Store>(`${this.baseEndpoint}/${id}/maintenance`, { reason });
  }

  async getStoresByCity(city: string): Promise<ApiResponse<Store[]>> {
    return apiService.get<Store[]>(`${this.baseEndpoint}/by-city/${city}`);
  }

  async getStoresByState(state: string): Promise<ApiResponse<Store[]>> {
    return apiService.get<Store[]>(`${this.baseEndpoint}/by-state/${state}`);
  }

  async getStoresByType(type: string): Promise<ApiResponse<Store[]>> {
    return apiService.get<Store[]>(`${this.baseEndpoint}/by-type/${type}`);
  }

  async getStoresByManager(managerId: string): Promise<ApiResponse<Store[]>> {
    return apiService.get<Store[]>(`${this.baseEndpoint}/by-manager/${managerId}`);
  }

  async getStoresNearby(latitude: number, longitude: number, radiusKm: number = 10): Promise<ApiResponse<Store[]>> {
    return apiService.get<Store[]>(`${this.baseEndpoint}/nearby?lat=${latitude}&lng=${longitude}&radius=${radiusKm}`);
  }

  async getStoresStatistics(): Promise<ApiResponse<{
    totalStores: number;
    activeStores: number;
    inactiveStores: number;
    maintenanceStores: number;
    storesByType: Record<string, number>;
    storesByState: Record<string, number>;
    storesByCity: Record<string, number>;
  }>> {
    return apiService.get(`${this.baseEndpoint}/statistics`);
  }
}

export const storesService = new StoresService();
