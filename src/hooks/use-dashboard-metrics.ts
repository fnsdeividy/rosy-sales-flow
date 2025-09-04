import { useQuery } from '@tanstack/react-query';
import { salesService } from '@/services/sales.service';
import { stockService } from '@/services/stock.service';
import { cashFlowService } from '@/services/cashflow.service';

export interface DashboardMetrics {
  sales: {
    totalRevenue: number;
    totalSales: number;
    averageTicket: number;
    salesGrowth: number;
    pendingOrders: number;
    completedSales: number;
  };
  stock: {
    totalProducts: number;
    lowStockItems: number;
    outOfStockItems: number;
    totalStockValue: number;
    stockAlerts: number;
  };
  cashflow: {
    totalIncome: number;
    totalExpenses: number;
    netCashFlow: number;
    monthlyGrowth: number;
  };
  customers: {
    totalCustomers: number;
    activeCustomers: number;
    newCustomersThisMonth: number;
    customerGrowth: number;
  };
}

export interface SalesStatistics {
  totalSales: number;
  totalRevenue: number;
  averageTicket: number;
  salesByStatus: Record<string, number>;
  salesByPaymentMethod: Record<string, number>;
}

export function useDashboardMetrics() {
  // Buscar estatísticas de vendas
  const salesStatsQuery = useQuery({
    queryKey: ['dashboard', 'sales-statistics'],
    queryFn: () => salesService.getSalesStatistics({
      startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(),
      endDate: new Date().toISOString()
    }),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Buscar estatísticas do mês anterior para comparação
  const previousMonthStatsQuery = useQuery({
    queryKey: ['dashboard', 'sales-statistics-previous'],
    queryFn: () => salesService.getSalesStatistics({
      startDate: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toISOString(),
      endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 0).toISOString()
    }),
    staleTime: 5 * 60 * 1000,
  });

  // Buscar vendas pendentes
  const pendingSalesQuery = useQuery({
    queryKey: ['dashboard', 'pending-sales'],
    queryFn: () => salesService.getSales({ status: 'pending', limit: 1000 }),
    staleTime: 2 * 60 * 1000, // 2 minutos
  });

  // Buscar alertas de estoque
  const stockAlertsQuery = useQuery({
    queryKey: ['dashboard', 'stock-alerts'],
    queryFn: () => stockService.getStockAlerts(),
    staleTime: 5 * 60 * 1000,
  });

  // Buscar todos os itens de estoque para calcular valor total
  const stockItemsQuery = useQuery({
    queryKey: ['dashboard', 'stock-items'],
    queryFn: () => stockService.getAll(),
    staleTime: 10 * 60 * 1000, // 10 minutos
  });

  // Buscar resumo do fluxo de caixa
  const cashFlowSummaryQuery = useQuery({
    queryKey: ['dashboard', 'cashflow-summary'],
    queryFn: () => cashFlowService.getCashFlowSummary({
      startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(),
      endDate: new Date().toISOString()
    }),
    staleTime: 5 * 60 * 1000,
  });

  // Buscar resumo do mês anterior para comparação
  const previousMonthCashFlowQuery = useQuery({
    queryKey: ['dashboard', 'cashflow-summary-previous'],
    queryFn: () => cashFlowService.getCashFlowSummary({
      startDate: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toISOString(),
      endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 0).toISOString()
    }),
    staleTime: 5 * 60 * 1000,
  });

  const isLoading =
    salesStatsQuery.isLoading ||
    previousMonthStatsQuery.isLoading ||
    pendingSalesQuery.isLoading ||
    stockAlertsQuery.isLoading ||
    stockItemsQuery.isLoading ||
    cashFlowSummaryQuery.isLoading ||
    previousMonthCashFlowQuery.isLoading;

  const error =
    salesStatsQuery.error ||
    previousMonthStatsQuery.error ||
    pendingSalesQuery.error ||
    stockAlertsQuery.error ||
    stockItemsQuery.error ||
    cashFlowSummaryQuery.error ||
    previousMonthCashFlowQuery.error;

  // Calcular métricas processadas
  const metrics: DashboardMetrics | null = (() => {
    if (isLoading || error) return null;

    const currentSales = salesStatsQuery.data?.data;
    const previousSales = previousMonthStatsQuery.data?.data;
    const pendingSales = pendingSalesQuery.data?.data?.sales || [];
    const stockAlerts = stockAlertsQuery.data;
    const stockItems = stockItemsQuery.data || [];
    const currentCashFlow = cashFlowSummaryQuery.data?.data;
    const previousCashFlow = previousMonthCashFlowQuery.data?.data;

    // Calcular crescimento de vendas
    const salesGrowth = previousSales?.totalRevenue
      ? ((currentSales?.totalRevenue || 0) - previousSales.totalRevenue) / previousSales.totalRevenue * 100
      : 0;

    // Calcular crescimento do fluxo de caixa
    const cashFlowGrowth = previousCashFlow?.netCashFlow
      ? ((currentCashFlow?.netCashFlow || 0) - previousCashFlow.netCashFlow) / Math.abs(previousCashFlow.netCashFlow) * 100
      : 0;

    // Calcular valor total do estoque
    const totalStockValue = stockItems.reduce((total, item) => {
      return total + (item.quantity * (item.product?.price || 0));
    }, 0);

    // Calcular clientes ativos (simulado - baseado em vendas únicas)
    const uniqueCustomers = new Set(pendingSales.map(sale => sale.customerEmail || sale.customerName));
    const activeCustomers = uniqueCustomers.size;

    return {
      sales: {
        totalRevenue: currentSales?.totalRevenue || 0,
        totalSales: currentSales?.totalSales || 0,
        averageTicket: currentSales?.averageTicket || 0,
        salesGrowth,
        pendingOrders: pendingSales.filter(sale => sale.status === 'pending').length,
        completedSales: currentSales?.salesByStatus?.completed || 0,
      },
      stock: {
        totalProducts: stockItems.length,
        lowStockItems: stockAlerts?.lowStock?.length || 0,
        outOfStockItems: stockAlerts?.outOfStock?.length || 0,
        totalStockValue,
        stockAlerts: stockAlerts?.totalAlerts || 0,
      },
      cashflow: {
        totalIncome: currentCashFlow?.totalIncome || 0,
        totalExpenses: currentCashFlow?.totalExpenses || 0,
        netCashFlow: currentCashFlow?.netCashFlow || 0,
        monthlyGrowth: cashFlowGrowth,
      },
      customers: {
        totalCustomers: activeCustomers,
        activeCustomers,
        newCustomersThisMonth: activeCustomers, // Simplificado
        customerGrowth: 0, // Seria calculado com dados históricos
      },
    };
  })();

  return {
    metrics,
    isLoading,
    error: error?.message || null,
    refetch: () => {
      salesStatsQuery.refetch();
      previousMonthStatsQuery.refetch();
      pendingSalesQuery.refetch();
      stockAlertsQuery.refetch();
      stockItemsQuery.refetch();
      cashFlowSummaryQuery.refetch();
      previousMonthCashFlowQuery.refetch();
    },
  };
}

// Hook para dados de vendas recentes
export function useRecentSales(limit: number = 5) {
  const { data: response, isLoading, error } = useQuery({
    queryKey: ['dashboard', 'recent-sales', limit],
    queryFn: () => salesService.getSales({
      status: 'completed',
      limit,
      page: 1
    }),
    staleTime: 2 * 60 * 1000, // 2 minutos
  });

  return {
    recentSales: response?.data?.sales || [],
    isLoading,
    error: error?.message || null,
  };
}

// Hook para produtos mais vendidos
export function useTopSellingProducts(limit: number = 5) {
  const { data: response, isLoading, error } = useQuery({
    queryKey: ['dashboard', 'top-products', limit],
    queryFn: () => salesService.getSales({
      status: 'completed',
      limit: 1000, // Buscar mais vendas para calcular produtos mais vendidos
    }),
    staleTime: 10 * 60 * 1000, // 10 minutos
  });

  // Processar dados para encontrar produtos mais vendidos
  const topProducts = (() => {
    if (!response?.data?.sales) return [];

    const productSales = new Map<string, { name: string; quantity: number; revenue: number }>();

    response.data.sales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = productSales.get(item.productId);
        if (existing) {
          existing.quantity += item.quantity;
          existing.revenue += item.total;
        } else {
          productSales.set(item.productId, {
            name: item.productName,
            quantity: item.quantity,
            revenue: item.total,
          });
        }
      });
    });

    return Array.from(productSales.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, limit);
  })();

  return {
    topProducts,
    isLoading,
    error: error?.message || null,
  };
}
