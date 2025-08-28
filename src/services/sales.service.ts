import { apiService, ApiResponse } from './api';

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Sale {
  id: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  total: number;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  paymentMethod: 'credit_card' | 'debit_card' | 'cash' | 'pix' | 'transfer';
  items: SaleItem[];
  createdAt: string;
  updatedAt: string;
  storeId?: string;
  userId: string;
}

export interface CreateSaleRequest {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  paymentMethod: 'credit_card' | 'debit_card' | 'cash' | 'pix' | 'transfer';
  storeId?: string;
}

export interface UpdateSaleRequest {
  status?: 'pending' | 'completed' | 'cancelled' | 'refunded';
  paymentMethod?: 'credit_card' | 'debit_card' | 'cash' | 'pix' | 'transfer';
}

export interface SalesFilters {
  status?: string;
  startDate?: string;
  endDate?: string;
  storeId?: string;
  customerName?: string;
  page?: number;
  limit?: number;
}

export interface SalesResponse {
  sales: Sale[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class SalesService {
  private readonly baseEndpoint = '/sales';

  async getSales(filters: SalesFilters = {}): Promise<ApiResponse<SalesResponse>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = `${this.baseEndpoint}?${params.toString()}`;
    return apiService.get<SalesResponse>(endpoint);
  }

  async getSaleById(id: string): Promise<ApiResponse<Sale>> {
    return apiService.get<Sale>(`${this.baseEndpoint}/${id}`);
  }

  async createSale(saleData: CreateSaleRequest): Promise<ApiResponse<Sale>> {
    return apiService.post<Sale>(this.baseEndpoint, saleData);
  }

  async updateSale(id: string, saleData: UpdateSaleRequest): Promise<ApiResponse<Sale>> {
    return apiService.put<Sale>(`${this.baseEndpoint}/${id}`, saleData);
  }

  async deleteSale(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${this.baseEndpoint}/${id}`);
  }

  async cancelSale(id: string, reason?: string): Promise<ApiResponse<Sale>> {
    return apiService.patch<Sale>(`${this.baseEndpoint}/${id}/cancel`, { reason });
  }

  async refundSale(id: string, amount: number, reason?: string): Promise<ApiResponse<Sale>> {
    return apiService.patch<Sale>(`${this.baseEndpoint}/${id}/refund`, { amount, reason });
  }

  async getSalesByDateRange(startDate: string, endDate: string): Promise<ApiResponse<Sale[]>> {
    return apiService.get<Sale[]>(`${this.baseEndpoint}/by-date-range?startDate=${startDate}&endDate=${endDate}`);
  }

  async getSalesByStore(storeId: string): Promise<ApiResponse<Sale[]>> {
    return apiService.get<Sale[]>(`${this.baseEndpoint}/by-store/${storeId}`);
  }

  async getSalesByUser(userId: string): Promise<ApiResponse<Sale[]>> {
    return apiService.get<Sale[]>(`${this.baseEndpoint}/by-user/${userId}`);
  }

  async getSalesStatistics(filters: SalesFilters = {}): Promise<ApiResponse<{
    totalSales: number;
    totalRevenue: number;
    averageTicket: number;
    salesByStatus: Record<string, number>;
    salesByPaymentMethod: Record<string, number>;
  }>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = `${this.baseEndpoint}/statistics?${params.toString()}`;
    return apiService.get(endpoint);
  }
}

export const salesService = new SalesService();
