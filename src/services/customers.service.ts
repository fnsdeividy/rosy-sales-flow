import { apiService } from './api';

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  birthDate?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Campos calculados
  fullName?: string;
  totalOrders?: number;
  totalSpent?: number;
  lastOrderDate?: string;
}

export interface CreateCustomerRequest {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  birthDate?: string;
  isActive?: boolean;
}

export interface UpdateCustomerRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  birthDate?: string;
  isActive?: boolean;
}

export interface CustomerFilters {
  search?: string;
  isActive?: boolean;
  city?: string;
  state?: string;
  hasEmail?: boolean;
  hasPhone?: boolean;
}

export interface CustomerStatistics {
  totalCustomers: number;
  activeCustomers: number;
  inactiveCustomers: number;
  customersWithEmail: number;
  customersWithPhone: number;
  averageOrderValue: number;
  topCustomers: Array<{
    id: string;
    name: string;
    totalSpent: number;
    totalOrders: number;
  }>;
  customersByCity: Record<string, number>;
  customersByState: Record<string, number>;
  newCustomersThisMonth: number;
  newCustomersLastMonth: number;
}

class CustomersService {
  private baseUrl = '/api/v1/customers';

  async getAll(page = 1, limit = 20, filters?: CustomerFilters) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (filters) {
      if (filters.search) params.append('search', filters.search);
      if (filters.isActive !== undefined) params.append('isActive', filters.isActive.toString());
      if (filters.city) params.append('city', filters.city);
      if (filters.state) params.append('state', filters.state);
      if (filters.hasEmail !== undefined) params.append('hasEmail', filters.hasEmail.toString());
      if (filters.hasPhone !== undefined) params.append('hasPhone', filters.hasPhone.toString());
    }

    return apiService.get<{
      customers: Customer[];
      total: number;
      totalPages: number;
      currentPage: number;
    }>(`${this.baseUrl}?${params}`);
  }

  async getById(id: string) {
    return apiService.get<Customer>(`${this.baseUrl}/${id}`);
  }

  async create(data: CreateCustomerRequest) {
    return apiService.post<Customer>(this.baseUrl, data);
  }

  async update(id: string, data: UpdateCustomerRequest) {
    return apiService.put<Customer>(`${this.baseUrl}/${id}`, data);
  }

  async delete(id: string) {
    return apiService.delete(`${this.baseUrl}/${id}`);
  }

  async activate(id: string) {
    return apiService.patch<Customer>(`${this.baseUrl}/${id}/activate`);
  }

  async deactivate(id: string) {
    return apiService.patch<Customer>(`${this.baseUrl}/${id}/deactivate`);
  }

  async getStatistics() {
    return apiService.get<CustomerStatistics>(`${this.baseUrl}/statistics`);
  }

  async getCustomerOrders(customerId: string, page = 1, limit = 10) {
    return apiService.get<{
      orders: any[];
      total: number;
      totalPages: number;
    }>(`${this.baseUrl}/${customerId}/orders?page=${page}&limit=${limit}`);
  }

  async searchByName(name: string) {
    return apiService.get<Customer[]>(`${this.baseUrl}/search?name=${encodeURIComponent(name)}`);
  }

  async searchByEmail(email: string) {
    return apiService.get<Customer[]>(`${this.baseUrl}/search?email=${encodeURIComponent(email)}`);
  }

  async searchByPhone(phone: string) {
    return apiService.get<Customer[]>(`${this.baseUrl}/search?phone=${encodeURIComponent(phone)}`);
  }

  async exportToCSV(filters?: CustomerFilters) {
    const params = new URLSearchParams();
    if (filters) {
      if (filters.search) params.append('search', filters.search);
      if (filters.isActive !== undefined) params.append('isActive', filters.isActive.toString());
      if (filters.city) params.append('city', filters.city);
      if (filters.state) params.append('state', filters.state);
    }

    const response = await fetch(`${apiService.getBaseUrl()}${this.baseUrl}/export/csv?${params}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao exportar CSV');
    }

    return response.blob();
  }

  // Métodos utilitários
  getFullName(customer: Customer): string {
    return `${customer.firstName} ${customer.lastName}`.trim();
  }

  formatPhone(phone?: string): string {
    if (!phone) return '';

    // Remove tudo que não é número
    const numbers = phone.replace(/\D/g, '');

    // Formata conforme o padrão brasileiro
    if (numbers.length === 11) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    } else if (numbers.length === 10) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
    }

    return phone;
  }

  formatZipCode(zipCode?: string): string {
    if (!zipCode) return '';

    const numbers = zipCode.replace(/\D/g, '');
    if (numbers.length === 8) {
      return `${numbers.slice(0, 5)}-${numbers.slice(5)}`;
    }

    return zipCode;
  }

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validatePhone(phone: string): boolean {
    const numbers = phone.replace(/\D/g, '');
    return numbers.length >= 10 && numbers.length <= 11;
  }

  validateZipCode(zipCode: string): boolean {
    const numbers = zipCode.replace(/\D/g, '');
    return numbers.length === 8;
  }
}

export const customersService = new CustomersService();
