import { apiService, ApiResponse } from './api';

export interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  taxRate: number;
  taxAmount: number;
}

export interface Invoice {
  id: string;
  number: string;
  series: string;
  customerId?: string;
  customerName: string;
  customerDocument: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerZipCode: string;
  total: number;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  status: 'draft' | 'issued' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  issueDate: string;
  dueDate: string;
  paymentDate?: string;
  items: InvoiceItem[];
  notes?: string;
  terms?: string;
  storeId?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvoiceRequest {
  customerName: string;
  customerDocument: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerZipCode: string;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
  }>;
  issueDate: string;
  dueDate: string;
  notes?: string;
  terms?: string;
  storeId?: string;
  discountAmount?: number;
}

export interface UpdateInvoiceRequest {
  customerName?: string;
  customerDocument?: string;
  customerAddress?: string;
  customerCity?: string;
  customerState?: string;
  customerZipCode?: string;
  items?: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
  }>;
  issueDate?: string;
  dueDate?: string;
  notes?: string;
  terms?: string;
  discountAmount?: number;
}

export interface InvoicesFilters {
  status?: string;
  startDate?: string;
  endDate?: string;
  customerName?: string;
  customerDocument?: string;
  storeId?: string;
  userId?: string;
  page?: number;
  limit?: number;
}

export interface InvoicesResponse {
  invoices: Invoice[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class InvoicesService {
  private readonly baseEndpoint = '/api/v1/invoices';

  async getInvoices(filters: InvoicesFilters = {}): Promise<ApiResponse<InvoicesResponse>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = `${this.baseEndpoint}?${params.toString()}`;
    return apiService.get<InvoicesResponse>(endpoint);
  }

  async getInvoiceById(id: string): Promise<ApiResponse<Invoice>> {
    return apiService.get<Invoice>(`${this.baseEndpoint}/${id}`);
  }

  async getInvoiceByNumber(number: string, series?: string): Promise<ApiResponse<Invoice>> {
    const params = new URLSearchParams();
    params.append('number', number);
    if (series) params.append('series', series);

    const endpoint = `${this.baseEndpoint}/by-number?${params.toString()}`;
    return apiService.get<Invoice>(endpoint);
  }

  async createInvoice(invoiceData: CreateInvoiceRequest): Promise<ApiResponse<Invoice>> {
    return apiService.post<Invoice>(this.baseEndpoint, invoiceData);
  }

  async updateInvoice(id: string, invoiceData: UpdateInvoiceRequest): Promise<ApiResponse<Invoice>> {
    return apiService.put<Invoice>(`${this.baseEndpoint}/${id}`, invoiceData);
  }

  async deleteInvoice(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${this.baseEndpoint}/${id}`);
  }

  async issueInvoice(id: string): Promise<ApiResponse<Invoice>> {
    return apiService.patch<Invoice>(`${this.baseEndpoint}/${id}/issue`);
  }

  async sendInvoice(id: string, email?: string): Promise<ApiResponse<{ message: string }>> {
    return apiService.patch<{ message: string }>(`${this.baseEndpoint}/${id}/send`, { email });
  }

  async cancelInvoice(id: string, reason?: string): Promise<ApiResponse<Invoice>> {
    return apiService.patch<Invoice>(`${this.baseEndpoint}/${id}/cancel`, { reason });
  }

  async markAsPaid(id: string, paymentDate?: string): Promise<ApiResponse<Invoice>> {
    return apiService.patch<Invoice>(`${this.baseEndpoint}/${id}/mark-paid`, { paymentDate });
  }

  async downloadInvoice(id: string, format: 'pdf' | 'xml' = 'pdf'): Promise<ApiResponse<{ downloadUrl: string }>> {
    return apiService.get<{ downloadUrl: string }>(`${this.baseEndpoint}/${id}/download?format=${format}`);
  }

  async getInvoicesByCustomer(customerDocument: string): Promise<ApiResponse<Invoice[]>> {
    return apiService.get<Invoice[]>(`${this.baseEndpoint}/by-customer/${customerDocument}`);
  }

  async getInvoicesByStore(storeId: string): Promise<ApiResponse<Invoice[]>> {
    return apiService.get<Invoice[]>(`${this.baseEndpoint}/by-store/${storeId}`);
  }

  async getInvoicesByUser(userId: string): Promise<ApiResponse<Invoice[]>> {
    return apiService.get<Invoice[]>(`${this.baseEndpoint}/by-user/${userId}`);
  }

  async getInvoicesByDateRange(startDate: string, endDate: string): Promise<ApiResponse<Invoice[]>> {
    return apiService.get<Invoice[]>(`${this.baseEndpoint}/by-date-range?startDate=${startDate}&endDate=${endDate}`);
  }

  async getInvoicesByStatus(status: string): Promise<ApiResponse<Invoice[]>> {
    return apiService.get<Invoice[]>(`${this.baseEndpoint}/by-status/${status}`);
  }

  async getInvoicesStatistics(filters: InvoicesFilters = {}): Promise<ApiResponse<{
    totalInvoices: number;
    totalAmount: number;
    paidAmount: number;
    overdueAmount: number;
    invoicesByStatus: Record<string, number>;
    invoicesByMonth: Record<string, number>;
    averageInvoiceValue: number;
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

export const invoicesService = new InvoicesService();
