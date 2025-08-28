import { apiService } from './api';
import { API_CONFIG } from '@/config/api';

export interface StockItem {
  id: string;
  productId: string;
  storeId: string;
  quantity: number;
  minQuantity: number;
  maxQuantity: number;
  location?: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  product?: {
    id: string;
    name: string;
    sku: string;
    price: number;
  };
  store?: {
    id: string;
    name: string;
  };
}

export interface CreateStockData {
  productId: string;
  storeId: string;
  quantity: number;
  minQuantity?: number;
  maxQuantity?: number;
  location?: string;
  status?: string;
}

export interface UpdateStockData extends Partial<CreateStockData> {
  id: string;
}

export interface StockMovement {
  id: string;
  stockId: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  reason: string;
  userId: string;
  createdAt: Date;
}

export interface StockAlerts {
  lowStock: StockItem[];
  outOfStock: StockItem[];
  totalAlerts: number;
}

export class StockService {
  async getAll(): Promise<StockItem[]> {
    const response = await apiService.get<StockItem[]>(API_CONFIG.ENDPOINTS.STOCK);
    return response.data;
  }

  async getById(id: string): Promise<StockItem> {
    const response = await apiService.get<StockItem>(`${API_CONFIG.ENDPOINTS.STOCK}/${id}`);
    return response.data;
  }

  async getByStore(storeId: string): Promise<StockItem[]> {
    const response = await apiService.get<StockItem[]>(`${API_CONFIG.ENDPOINTS.STOCK}?storeId=${storeId}`);
    return response.data;
  }

  async getByProduct(productId: string): Promise<StockItem[]> {
    const response = await apiService.get<StockItem[]>(`${API_CONFIG.ENDPOINTS.STOCK}?productId=${productId}`);
    return response.data;
  }

  async create(stockData: CreateStockData): Promise<StockItem> {
    const response = await apiService.post<StockItem>(API_CONFIG.ENDPOINTS.STOCK, stockData);
    return response.data;
  }

  async update(stockData: UpdateStockData): Promise<StockItem> {
    const response = await apiService.patch<StockItem>(
      `${API_CONFIG.ENDPOINTS.STOCK}/${stockData.id}`,
      stockData
    );
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await apiService.delete(`${API_CONFIG.ENDPOINTS.STOCK}/${id}`);
  }

  async updateQuantity(id: string, quantity: number): Promise<StockItem> {
    const response = await apiService.patch<StockItem>(
      `${API_CONFIG.ENDPOINTS.STOCK}/${id}/quantity`,
      { quantity }
    );
    return response.data;
  }

  async updateQuantityByProductAndStore(
    productId: string,
    storeId: string,
    quantity: number
  ): Promise<StockItem> {
    const response = await apiService.patch<StockItem>(
      `${API_CONFIG.ENDPOINTS.STOCK}/${productId}/${storeId}/quantity`,
      { quantity }
    );
    return response.data;
  }

  async getLowStock(threshold?: number): Promise<StockItem[]> {
    const endpoint = threshold
      ? `${API_CONFIG.ENDPOINTS.STOCK}/low-stock?threshold=${threshold}`
      : `${API_CONFIG.ENDPOINTS.STOCK}/low-stock`;

    const response = await apiService.get<StockItem[]>(endpoint);
    return response.data;
  }

  async getStockAlerts(): Promise<StockAlerts> {
    const response = await apiService.get<StockAlerts>(`${API_CONFIG.ENDPOINTS.STOCK}/alerts`);
    return response.data;
  }

  // Validações
  validateStockData(data: CreateStockData): string[] {
    const errors: string[] = [];

    if (!data.productId) errors.push('Product ID is required');
    if (!data.storeId) errors.push('Store ID is required');
    if (data.quantity < 0) errors.push('Quantity cannot be negative');
    if (data.minQuantity && data.minQuantity < 0) errors.push('Min quantity cannot be negative');
    if (data.maxQuantity && data.maxQuantity < 0) errors.push('Max quantity cannot be negative');
    if (data.minQuantity && data.maxQuantity && data.minQuantity > data.maxQuantity) {
      errors.push('Min quantity cannot be greater than max quantity');
    }
    if (data.quantity < (data.minQuantity || 0)) {
      errors.push('Quantity cannot be less than min quantity');
    }
    if (data.maxQuantity && data.quantity > data.maxQuantity) {
      errors.push('Quantity cannot be greater than max quantity');
    }

    return errors;
  }
}

export const stockService = new StockService(); 