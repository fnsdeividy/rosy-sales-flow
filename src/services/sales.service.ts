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
  customerId?: string;
  storeId?: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    unitPrice: number;
  }>;
  paymentMethod: 'credit_card' | 'debit_card' | 'cash' | 'pix' | 'transfer';
  status?: 'pending' | 'completed' | 'cancelled' | 'refunded';
  total?: number;
  totalAmount?: number;
  notes?: string;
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
  private readonly baseEndpoint = '/api/v1/sales';

  async getSales(filters: SalesFilters = {}): Promise<ApiResponse<SalesResponse>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = `${this.baseEndpoint}?${params.toString()}`;
    const response = await apiService.get<SalesResponse>(endpoint);

    // Convert string prices to numbers in sales data
    if (response.data && response.data.sales) {
      response.data.sales = response.data.sales.map(sale => ({
        ...sale,
        total: typeof sale.total === 'string' ? parseFloat(sale.total) : sale.total,
        items: sale.items.map(item => ({
          ...item,
          price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
          total: typeof item.total === 'string' ? parseFloat(item.total) : item.total,
        }))
      }));
    }

    return response;
  }

  async getSaleById(id: string): Promise<ApiResponse<Sale>> {
    const response = await apiService.get<Sale>(`${this.baseEndpoint}/${id}`);

    // Convert string prices to numbers
    if (response.data) {
      response.data = {
        ...response.data,
        total: typeof response.data.total === 'string' ? parseFloat(response.data.total) : response.data.total,
        items: response.data.items.map(item => ({
          ...item,
          price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
          total: typeof item.total === 'string' ? parseFloat(item.total) : item.total,
        }))
      };
    }

    return response;
  }

  async createSale(saleData: CreateSaleRequest): Promise<ApiResponse<Sale>> {
    const response = await apiService.post<Sale>(this.baseEndpoint, saleData);

    // Convert string prices to numbers
    if (response.data) {
      response.data = {
        ...response.data,
        total: typeof response.data.total === 'string' ? parseFloat(response.data.total) : response.data.total,
        items: response.data.items.map(item => ({
          ...item,
          price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
          total: typeof item.total === 'string' ? parseFloat(item.total) : item.total,
        }))
      };
    }

    return response;
  }

  async updateSale(id: string, saleData: UpdateSaleRequest): Promise<ApiResponse<Sale>> {
    const response = await apiService.put<Sale>(`${this.baseEndpoint}/${id}`, saleData);

    // Convert string prices to numbers
    if (response.data) {
      response.data = {
        ...response.data,
        total: typeof response.data.total === 'string' ? parseFloat(response.data.total) : response.data.total,
        items: response.data.items.map(item => ({
          ...item,
          price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
          total: typeof item.total === 'string' ? parseFloat(item.total) : item.total,
        }))
      };
    }

    return response;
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
