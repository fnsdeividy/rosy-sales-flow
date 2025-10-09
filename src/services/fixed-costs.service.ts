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
  private readonly baseEndpoint: string = '/api/v1/production/fixed-costs';

  constructor() {
    console.log('🔧 FixedCostsService - constructor called');
    console.log('🔧 FixedCostsService - baseEndpoint:', this.baseEndpoint);

    // Garantir que o baseEndpoint nunca seja undefined
    if (!this.baseEndpoint) {
      console.error('❌ baseEndpoint is undefined in constructor!');
      (this as any).baseEndpoint = '/api/v1/production/fixed-costs';
    }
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

    // Validação de segurança
    const endpoint = this.baseEndpoint || '/api/v1/production/fixed-costs';
    if (!endpoint || endpoint === 'undefined') {
      console.error('❌ Endpoint inválido no createFixedCost:', endpoint);
      throw new Error('Endpoint de custos fixos não configurado corretamente');
    }

    console.log('🔧 createFixedCost - usando endpoint:', endpoint);
    return apiService.post<FixedCost>(endpoint, data);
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

// Factory function para garantir inicialização correta
const createFixedCostsService = (): FixedCostsService => {
  console.log('🔧 Criando nova instância do FixedCostsService...');
  const service = new FixedCostsService();

  // Verificar se a instância foi criada corretamente
  if (!(service as any).baseEndpoint) {
    console.error('❌ Instância criada sem baseEndpoint!');
    (service as any).baseEndpoint = '/api/v1/production/fixed-costs';
  }

  console.log('✅ FixedCostsService criado com baseEndpoint:', (service as any).baseEndpoint);
  return service;
};

// Singleton instance
let serviceInstance: FixedCostsService | null = null;

export const getFixedCostsService = (): FixedCostsService => {
  if (!serviceInstance) {
    serviceInstance = createFixedCostsService();
  }
  return serviceInstance;
};

// Export para compatibilidade
export const fixedCostsService = getFixedCostsService();
