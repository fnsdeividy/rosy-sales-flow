import { apiService, ApiResponse } from './api';

export interface Transaction {
  id: string;
  type: 'income' | 'expense' | 'transfer';
  category: string;
  description: string;
  amount: number;
  date: string;
  reference?: string;
  storeId?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  attachments?: string[];
  notes?: string;
}

export interface CreateTransactionRequest {
  type: 'income' | 'expense' | 'transfer';
  category: string;
  description: string;
  amount: number;
  date: string;
  reference?: string;
  storeId?: string;
  notes?: string;
}

export interface UpdateTransactionRequest {
  category?: string;
  description?: string;
  amount?: number;
  date?: string;
  reference?: string;
  notes?: string;
}

export interface TransactionsFilters {
  type?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  storeId?: string;
  userId?: string;
  minAmount?: number;
  maxAmount?: number;
  page?: number;
  limit?: number;
}

export interface TransactionsResponse {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CashFlowSummary {
  totalIncome: number;
  totalExpenses: number;
  netFlow: number;
  balance: number;
  transactionsCount: number;
  incomeByCategory: Record<string, number>;
  expensesByCategory: Record<string, number>;
  dailyFlow: Array<{
    date: string;
    income: number;
    expenses: number;
    net: number;
  }>;
}

class CashFlowService {
  private readonly baseEndpoint: string;

  constructor() {
    this.baseEndpoint = '/api/v1/cashflow';
    console.log('🔧 Debug - CashFlowService baseEndpoint initialized:', this.baseEndpoint);
  }

  async getTransactions(filters: TransactionsFilters = {}): Promise<ApiResponse<TransactionsResponse>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = `${this.baseEndpoint}?${params.toString()}`;
    return apiService.get<TransactionsResponse>(endpoint);
  }

  async getTransactionById(id: string): Promise<ApiResponse<Transaction>> {
    return apiService.get<Transaction>(`${this.baseEndpoint}/${id}`);
  }

  async createTransaction(transactionData: CreateTransactionRequest): Promise<ApiResponse<Transaction>> {
    console.log('🔧 Debug - baseEndpoint:', this.baseEndpoint);
    console.log('🔧 Debug - transactionData:', transactionData);

    // Test direto
    const testEndpoint = '/api/v1/cashflow';
    console.log('🔧 Debug - testEndpoint:', testEndpoint);

    return apiService.post<Transaction>(testEndpoint, transactionData);
  }

  async updateTransaction(id: string, transactionData: UpdateTransactionRequest): Promise<ApiResponse<Transaction>> {
    return apiService.patch<Transaction>(`${this.baseEndpoint}/${id}`, transactionData);
  }

  async deleteTransaction(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${this.baseEndpoint}/${id}`);
  }

  async getTransactionsByDateRange(startDate: string, endDate: string): Promise<ApiResponse<Transaction[]>> {
    return apiService.get<Transaction[]>(`${this.baseEndpoint}/by-date-range?startDate=${startDate}&endDate=${endDate}`);
  }

  async getTransactionsByCategory(category: string): Promise<ApiResponse<Transaction[]>> {
    return apiService.get<Transaction[]>(`${this.baseEndpoint}/by-category/${category}`);
  }

  async getTransactionsByStore(storeId: string): Promise<ApiResponse<Transaction[]>> {
    return apiService.get<Transaction[]>(`${this.baseEndpoint}/by-store/${storeId}`);
  }

  async getTransactionsByUser(userId: string): Promise<ApiResponse<Transaction[]>> {
    return apiService.get<Transaction[]>(`${this.baseEndpoint}/by-user/${userId}`);
  }

  async getCashFlowSummary(filters: TransactionsFilters = {}): Promise<ApiResponse<CashFlowSummary>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = `${this.baseEndpoint}/summary/overview?${params.toString()}`;
    return apiService.get<CashFlowSummary>(endpoint);
  }

  async getCashFlowByPeriod(period: 'daily' | 'weekly' | 'monthly' | 'yearly', startDate: string, endDate: string): Promise<ApiResponse<CashFlowSummary>> {
    return apiService.get<CashFlowSummary>(`${this.baseEndpoint}/by-period?period=${period}&startDate=${startDate}&endDate=${endDate}`);
  }

  async getCategories(): Promise<ApiResponse<string[]>> {
    return apiService.get<string[]>(`${this.baseEndpoint}/categories/list`);
  }

  async getCashFlowStatistics(filters: TransactionsFilters = {}): Promise<ApiResponse<{
    totalTransactions: number;
    totalIncome: number;
    totalExpenses: number;
    averageTransactionValue: number;
    transactionsByType: Record<string, number>;
    transactionsByCategory: Record<string, number>;
    transactionsByMonth: Record<string, number>;
    topIncomeCategories: Array<{ category: string; amount: number }>;
    topExpenseCategories: Array<{ category: string; amount: number }>;
  }>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const endpoint = `${this.baseEndpoint}/statistics/overview?${params.toString()}`;
    return apiService.get(endpoint);
  }

  async exportTransactions(filters: TransactionsFilters = {}, format: 'csv' | 'xlsx' = 'csv'): Promise<ApiResponse<{ downloadUrl: string }>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    params.append('format', format);
    const endpoint = `${this.baseEndpoint}/export/transactions?${params.toString()}`;
    return apiService.get<{ downloadUrl: string }>(endpoint);
  }
}

export const cashFlowService = new CashFlowService();
