import { apiService } from './api';
import { API_CONFIG } from '@/config/api';

export interface StockItem {
  id: string;
  productId: string;
  storeId: string;
  quantity: number;
  minQuantity: number;
  maxQuantity?: number;
  location?: string;
  status?: string;
  unitCost?: number;
  totalCost?: number;
  costBreakdown?: {
    materialCost?: number;
    packagingCost?: number;
    overheadCost?: number;
    unitMaterialCost?: number;
    unitPackagingCost?: number;
    unitOverheadCost?: number;
  };
  createdAt: Date;
  updatedAt: Date;
  product?: {
    id: string;
    name: string;
    sku?: string;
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
  minStockLevel: number;
  maxStockLevel?: number;
  location?: string;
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
    // Converter os nomes dos campos para o formato esperado pelo backend
    const backendData = {
      productId: stockData.productId,
      storeId: stockData.storeId,
      quantity: stockData.quantity,
      minStockLevel: stockData.minStockLevel,
      maxStockLevel: stockData.maxStockLevel,
      location: stockData.location,
      status: stockData.status,
    };

    const response = await apiService.post<StockItem>(API_CONFIG.ENDPOINTS.STOCK, backendData);
    return response.data;
  }

  async update(stockData: UpdateStockData): Promise<StockItem> {
    const { id, ...data } = stockData;

    // Converter os nomes dos campos para o formato esperado pelo backend
    const backendData: any = {};
    if (data.quantity !== undefined) backendData.quantity = data.quantity;
    if (data.minStockLevel !== undefined) backendData.minStockLevel = data.minStockLevel;
    if (data.maxStockLevel !== undefined) backendData.maxStockLevel = data.maxStockLevel;
    if (data.location !== undefined) backendData.location = data.location;
    if (data.status !== undefined) backendData.status = data.status;

    const response = await apiService.put<StockItem>(
      `${API_CONFIG.ENDPOINTS.STOCK}/${id}`,
      backendData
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

  async getLowStock(storeId?: string): Promise<StockItem[]> {
    const endpoint = storeId
      ? `${API_CONFIG.ENDPOINTS.STOCK}/low-stock?storeId=${storeId}`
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
    if (data.minStockLevel && data.minStockLevel < 0) errors.push('Min stock level cannot be negative');
    if (data.maxStockLevel && data.maxStockLevel < 0) errors.push('Max stock level cannot be negative');
    if (data.minStockLevel && data.maxStockLevel && data.minStockLevel > data.maxStockLevel) {
      errors.push('Min stock level cannot be greater than max stock level');
    }
    if (data.quantity < (data.minStockLevel || 0)) {
      errors.push('Quantity cannot be less than min stock level');
    }
    if (data.maxStockLevel && data.quantity > data.maxStockLevel) {
      errors.push('Quantity cannot be greater than max stock level');
    }

    return errors;
  }
}

export const stockService = new StockService(); 