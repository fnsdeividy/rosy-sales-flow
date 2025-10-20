import { apiService } from './api';

export interface Material {
  id: string;
  name: string;
  baseUnit: Unit;
  densityGPerMl?: number | null;
  sku?: string | null;
  minStock: number;
  createdAt: Date;
  updatedAt: Date;
  batches?: MaterialBatch[];
}

export interface MaterialBatch {
  id: string;
  materialId: string;
  qty: number;
  unit: Unit;
  unitCost: number;
  totalCost: number;
  supplier?: string | null;
  lotCode?: string | null;
  expiryDate?: Date | null;
  receivedAt: Date;
  status: BatchStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductBom {
  id: string;
  productId: string;
  materialId: string;
  qty: number;
  unit: Unit;
  wastePercent: number;
  notes?: string | null;
  material?: Material;
}

export interface ProductionOrder {
  id: string;
  productId: string;
  productName?: string;
  plannedOutputQty: number;
  plannedUnit: Unit;
  actualOutputQty?: number;
  startedAt?: Date;
  finishedAt?: Date;
  status: ProductionOrderStatus;
  costingMethodSnapshot: CostingMethod;
  overheadPercent: number;
  packagingCostPerOutputUnit: number;
  totalCost?: number;
  unitCost?: number;
  batchCode?: string;
  createdAt: Date;
  materialAvailability?: MaterialAvailabilityDto[];
}

export interface MaterialAvailabilityDto {
  materialId: string;
  materialName: string;
  requiredQty: number;
  requiredUnit: Unit;
  availableQty: number;
  status: 'available' | 'partial' | 'unavailable';
  shortfall?: number;
}

export interface CostBreakdownDto {
  materialCost: number;
  packagingCost: number;
  overheadCost: number;
  totalCost: number;
  unitCost: number;
  materialBreakdown: {
    materialName: string;
    qty: number;
    unit: Unit;
    unitCost: number;
    totalCost: number;
    batchInfo?: string;
  }[];
}

export interface ProductionMetrics {
  totalOrders: number;
  monthlyOrders: number;
  weeklyOrders: number;
  inProgressOrders: number;
  finishedOrders: number;
  avgCostPerUnit: number;
}

export enum Unit {
  g = 'g',
  kg = 'kg',
  ml = 'ml',
  L = 'L',
  un = 'un'
}

export enum CostingMethod {
  fifo = 'fifo',
  wac = 'wac'
}

export enum BatchStatus {
  available = 'available',
  reserved = 'reserved',
  consumed = 'consumed'
}

export enum ProductionOrderStatus {
  draft = 'draft',
  in_progress = 'in_progress',
  finished = 'finished',
  canceled = 'canceled'
}

// Materials API
export const materialsApi = {
  // Materials
  getAllMaterials: () => apiService.get<Material[]>('/api/v1/production/materials'),
  getMaterial: (id: string) => apiService.get<Material>(`/api/v1/production/materials/${id}`),
  createMaterial: (data: Omit<Material, 'id' | 'createdAt' | 'updatedAt'>) =>
    apiService.post<Material>('/api/v1/production/materials', data),
  updateMaterial: (id: string, data: Partial<Material>) =>
    apiService.put<Material>(`/api/v1/production/materials/${id}`, data),
  deleteMaterial: (id: string) => apiService.delete(`/api/v1/production/materials/${id}`),
  getLowStockMaterials: () => apiService.get('/api/v1/production/materials/low-stock'),

  // Material Batches
  getMaterialBatches: (materialId: string) =>
    apiService.get<MaterialBatch[]>(`/api/v1/production/batches/material/${materialId}`),
  getBatch: (id: string) => apiService.get<MaterialBatch>(`/api/v1/production/batches/${id}`),
  createBatch: (data: Omit<MaterialBatch, 'id' | 'createdAt' | 'updatedAt' | 'totalCost'>) => {
    const { status, ...dataWithoutStatus } = data;  // Remove status if it exists
    return apiService.post<MaterialBatch>('/api/v1/production/batches', dataWithoutStatus);
  },
  updateBatch: (id: string, data: Partial<MaterialBatch>) =>
    apiService.put<MaterialBatch>(`/api/v1/production/batches/${id}`, data),
  deleteBatch: (id: string) => apiService.delete(`/api/v1/production/batches/${id}`),

  // BOM
  getProductBom: (productId: string) =>
    apiService.get<ProductBom[]>(`/api/v1/production/bom/product/${productId}`),
  getMultipleProductsBom: (productIds: string[]) =>
    apiService.post<Record<string, ProductBom[]>>('/api/v1/production/bom/batch/products', { productIds }),
  createBomItem: (data: Omit<ProductBom, 'id' | 'createdAt' | 'updatedAt'>) =>
    apiService.post<ProductBom>('/api/v1/production/bom', data),
  createBomItemsBatch: (data: Omit<ProductBom, 'id' | 'createdAt' | 'updatedAt'>[]) =>
    apiService.post<ProductBom[]>('/api/v1/production/bom/batch', data),
  updateBomItem: (id: string, data: Partial<ProductBom>) =>
    apiService.put<ProductBom>(`/api/v1/production/bom/${id}`, data),
  deleteBomItem: (id: string) => apiService.delete(`/api/v1/production/bom/${id}`),
  scaleRecipe: (data: { productId: string; targetOutputQty: number; targetUnit: Unit }) =>
    apiService.post('/api/v1/production/bom/scale-recipe', data),
};

// Production Orders API
export const productionOrdersApi = {
  getAll: () => apiService.get<ProductionOrder[]>('/api/v1/production/orders'),
  get: (id: string) => apiService.get<ProductionOrder>(`/api/v1/production/orders/${id}`),
  create: (data: {
    productId: string;
    plannedOutputQty: number;
    plannedUnit: Unit;
    costingMethodSnapshot: CostingMethod;
    overheadPercent?: number;
    packagingCostPerOutputUnit?: number;
  }) => apiService.post<ProductionOrder>('/api/v1/production/orders', data),
  update: (id: string, data: Partial<ProductionOrder>) =>
    apiService.put<ProductionOrder>(`/api/v1/production/orders/${id}`, data),
  delete: (id: string) => apiService.delete(`/api/v1/production/orders/${id}`),
  start: (id: string, data: { startedAt: string }) =>
    apiService.post(`/api/v1/production/orders/${id}/start`, data),
  finish: (id: string, data: {
    finishedAt: string;
    actualOutputQty: number;
    batchCode?: string
  }) => apiService.post(`/api/v1/production/orders/${id}/finish`, data),
  cancel: (id: string) => apiService.post(`/api/v1/production/orders/${id}/cancel`),
  getMaterialAvailability: (id: string) =>
    apiService.get<MaterialAvailabilityDto[]>(`/api/v1/production/orders/${id}/material-availability`),
  getCostBreakdown: (id: string) =>
    apiService.get<CostBreakdownDto>(`/api/v1/production/orders/${id}/cost-breakdown`),
  getMetrics: () => apiService.get<ProductionMetrics>('/api/v1/production/orders/metrics'),
};

// Costs API
export const costsApi = {
  getSuggestedPrice: (productId: string, markup: number = 30) =>
    apiService.get(`/api/v1/production/costs/suggested-price/${productId}?markup=${markup}`),
  getCostHistory: (productId: string, limit: number = 10) =>
    apiService.get(`/api/v1/production/costs/history/${productId}?limit=${limit}`),
};
