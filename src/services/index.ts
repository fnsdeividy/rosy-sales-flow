// Serviços existentes
export { apiService } from './api';
export { authService } from './auth.service';
export { productsService } from './products.service';
export { stockService } from './stock.service';

// Novos serviços para integração com backend
export { salesService } from './sales.service';
export { usersService } from './users.service';
export { storesService } from './stores.service';
export { invoicesService } from './invoices.service';
export { cashFlowService } from './cashflow.service';

// Tipos e interfaces
export type { ApiResponse, ApiError } from './api';
export type { Product } from './products.service';
export type { StockItem } from './stock.service';
export type { Sale, SaleItem, CreateSaleRequest, UpdateSaleRequest, SalesFilters, SalesResponse } from './sales.service';
export type { User, CreateUserRequest, UpdateUserRequest, UsersFilters, UsersResponse } from './users.service';
export type { Store, CreateStoreRequest, UpdateStoreRequest, StoresFilters, StoresResponse } from './stores.service';
export type { Invoice, InvoiceItem, CreateInvoiceRequest, UpdateInvoiceRequest, InvoicesFilters, InvoicesResponse } from './invoices.service';
export type { Transaction, CreateTransactionRequest, UpdateTransactionRequest, TransactionsFilters, TransactionsResponse, CashFlowSummary } from './cashflow.service'; 