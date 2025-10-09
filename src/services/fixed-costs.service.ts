import { apiService, ApiResponse } from './api';

export interface FixedCost {
  id: string;
  name: string;
  description: string;
  amount: number;
  frequency: 'monthly' | 'daily' | 'yearly';
  category: 'overhead' | 'labor' | 'utilities' | 'rent' | 'other';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFixedCostRequest {
  name: string;
  description: string;
  amount: number;
  frequency: 'monthly' | 'daily' | 'yearly';
  category: 'overhead' | 'labor' | 'utilities' | 'rent' | 'other';
  isActive: boolean;
}

export interface UpdateFixedCostRequest {
  name?: string;
  description?: string;
  amount?: number;
  frequency?: 'monthly' | 'daily' | 'yearly';
  category?: 'overhead' | 'labor' | 'utilities' | 'rent' | 'other';
  isActive?: boolean;
}

export interface FixedCostsFilters {
  category?: string;
  isActive?: boolean;
  frequency?: string;
}

export interface CostSummary {
  totalMonthly: number;
  totalDaily: number;
  totalYearly: number;
  byCategory: Record<string, number>;
  byFrequency: Record<string, number>;
  activeCosts: number;
  inactiveCosts: number;
}

class FixedCostsService {
  private readonly baseEndpoint: string;

  constructor() {
    this.baseEndpoint = '/api/v1/production/fixed-costs';
    console.log('🔧 FixedCostsService - baseEndpoint:', this.baseEndpoint);
  }

  async getFixedCosts(filters: FixedCostsFilters = {}): Promise<ApiResponse<FixedCost[]>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = params.toString()
      ? `${this.baseEndpoint}?${params.toString()}`
      : this.baseEndpoint;

    return apiService.get<FixedCost[]>(endpoint);
  }

  async getFixedCostById(id: string): Promise<ApiResponse<FixedCost>> {
    return apiService.get<FixedCost>(`${this.baseEndpoint}/${id}`);
  }

  async createFixedCost(data: CreateFixedCostRequest): Promise<ApiResponse<FixedCost>> {
    console.log('🔧 createFixedCost - baseEndpoint:', this.baseEndpoint);
    console.log('🔧 createFixedCost - data:', data);
    return apiService.post<FixedCost>(this.baseEndpoint, data);
  }

  async updateFixedCost(id: string, data: UpdateFixedCostRequest): Promise<ApiResponse<FixedCost>> {
    return apiService.patch<FixedCost>(`${this.baseEndpoint}/${id}`, data);
  }

  async deleteFixedCost(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${this.baseEndpoint}/${id}`);
  }

  async getCostsSummary(filters: FixedCostsFilters = {}): Promise<ApiResponse<CostSummary>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = params.toString()
      ? `${this.baseEndpoint}/summary?${params.toString()}`
      : `${this.baseEndpoint}/summary`;

    return apiService.get<CostSummary>(endpoint);
  }

  async toggleCostStatus(id: string): Promise<ApiResponse<FixedCost>> {
    return apiService.patch<FixedCost>(`${this.baseEndpoint}/${id}/toggle-status`);
  }

  async duplicateCost(id: string, newName: string): Promise<ApiResponse<FixedCost>> {
    return apiService.post<FixedCost>(`${this.baseEndpoint}/${id}/duplicate`, { name: newName });
  }
}

export const fixedCostsService = new FixedCostsService();
