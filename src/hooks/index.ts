// Hooks existentes
export { useMobile } from './use-mobile';
export { useProducts } from './use-products';
export { useStock, useLowStock } from './use-stock';
export { useToast } from './use-toast';

// Novos hooks para integração com backend
export { useSales, useSaleById } from './use-sales';
export { useUsers, useUserById, useCurrentUser } from './use-users';
export { useStores, useStoreById } from './use-stores';
export { useInvoices, useInvoiceById } from './use-invoices';
export { useCashFlow, useTransactionById, useCashFlowSummary } from './use-cashflow'; 