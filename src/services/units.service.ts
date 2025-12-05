import { apiService, ApiResponse } from './api';

export interface Unit {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUnitData {
  code: string;
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateUnitData {
  code?: string;
  name?: string;
  description?: string;
  isActive?: boolean;
}

export class UnitsService {
  private baseEndpoint = '/api/v1/production/measurement-units';

  getAll = async (): Promise<Unit[]> => {
    if (!apiService) {
      throw new Error('API service not initialized');
    }
    const response = await apiService.get<Unit[]>(this.baseEndpoint);
    const units = Array.isArray(response.data) ? response.data : [];
    return units;
  }

  getById = async (id: string): Promise<Unit> => {
    const response = await apiService.get<Unit>(`${this.baseEndpoint}/${id}`);
    return response.data;
  }

  create = async (unitData: CreateUnitData): Promise<Unit> => {
    const response = await apiService.post<Unit>(this.baseEndpoint, unitData);
    return response.data;
  }

  update = async (id: string, unitData: UpdateUnitData): Promise<Unit> => {
    const response = await apiService.put<Unit>(`${this.baseEndpoint}/${id}`, unitData);
    return response.data;
  }

  delete = async (id: string): Promise<void> => {
    try {
      await apiService.delete(`${this.baseEndpoint}/${id}`);
    } catch (error: any) {
      if (error.message?.includes('404') || error.message?.includes('Not Found')) {
        throw new Error('Unidade não encontrada ou já foi deletada');
      }
      throw error;
    }
  }
}

export const unitsService = new UnitsService();

