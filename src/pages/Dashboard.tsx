import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { SalesChart } from '@/components/dashboard/SalesChart';
import { RecentSalesList } from '@/components/dashboard/RecentSalesList';
import { TopProductsList } from '@/components/dashboard/TopProductsList';
import { BusinessInsights } from '@/components/dashboard/BusinessInsights';
import { StockAlerts } from '@/components/dashboard/StockAlerts';
import { NetworkStatus } from '@/components/ui/network-status';
import { useDashboardMetrics } from '@/hooks/use-dashboard-metrics';
import { formatCurrency } from '@/lib/utils';
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  TrendingUp,
  AlertTriangle,
  BarChart3,
  Activity
} from 'lucide-react';

export function Dashboard() {
  const { metrics, isLoading, error } = useDashboardMetrics();

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <AlertTriangle className="h-12 w-12 mx-auto text-red-500 mb-4" />
          <h3 className="text-lg font-semibold text-red-600">Erro ao carregar dashboard</h3>
          <p className="text-muted-foreground mt-2">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Bem-vindo ao Dashboard! 👋
            </h1>
            <p className="text-white/90 text-lg">
              Gerencie seu negócio com facilidade e eficiência
            </p>
          </div>
          <div className="hidden md:flex items-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <BarChart3 className="w-8 h-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Métricas Principais */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Receita Total"
          value={formatCurrency(metrics?.sales.totalRevenue || 0)}
          subtitle="Este mês"
          icon={DollarSign}
          trend={metrics?.sales.salesGrowth ? {
            value: metrics.sales.salesGrowth,
            isPositive: metrics.sales.salesGrowth > 0,
            label: "vs mês anterior"
          } : undefined}
          isLoading={isLoading}
        />

        <MetricCard
          title="Vendas"
          value={metrics?.sales.totalSales || 0}
          subtitle={`${metrics?.sales.completedSales || 0} concluídas`}
          icon={ShoppingCart}
          trend={metrics?.sales.salesGrowth ? {
            value: metrics.sales.salesGrowth,
            isPositive: metrics.sales.salesGrowth > 0,
            label: "vs mês anterior"
          } : undefined}
          isLoading={isLoading}
        />

        <MetricCard
          title="Clientes Ativos"
          value={metrics?.customers.activeCustomers || 0}
          subtitle={`${metrics?.customers.newCustomersThisMonth || 0} novos este mês`}
          icon={Users}
          isLoading={isLoading}
        />

        <MetricCard
          title="Produtos em Estoque"
          value={metrics?.stock.totalProducts || 0}
          subtitle={`${metrics?.stock.lowStockItems || 0} com estoque baixo`}
          icon={Package}
          trend={metrics?.stock.stockAlerts ? {
            value: metrics.stock.stockAlerts,
            isPositive: false,
            label: "alertas ativos"
          } : undefined}
          isLoading={isLoading}
        />
      </div>

      {/* Métricas Secundárias */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Ticket Médio"
          value={formatCurrency(metrics?.sales.averageTicket || 0)}
          subtitle="Por venda"
          icon={BarChart3}
          isLoading={isLoading}
        />

        <MetricCard
          title="Pedidos Pendentes"
          value={metrics?.sales.pendingOrders || 0}
          subtitle="Aguardando processamento"
          icon={Activity}
          isLoading={isLoading}
        />

        <MetricCard
          title="Fluxo de Caixa"
          value={formatCurrency(metrics?.cashflow.netCashFlow || 0)}
          subtitle="Líquido do mês"
          icon={TrendingUp}
          trend={metrics?.cashflow.monthlyGrowth ? {
            value: metrics.cashflow.monthlyGrowth,
            isPositive: metrics.cashflow.monthlyGrowth > 0,
            label: "vs mês anterior"
          } : undefined}
          isLoading={isLoading}
        />

        <MetricCard
          title="Valor do Estoque"
          value={formatCurrency(metrics?.stock.totalStockValue || 0)}
          subtitle="Valor total em estoque"
          icon={Package}
          isLoading={isLoading}
        />
      </div>

      {/* Gráficos e Listas */}
      <div className="grid gap-6 md:grid-cols-2">
        <SalesChart />
        <RecentSalesList />
      </div>

      {/* Insights e Produtos Mais Vendidos */}
      <div className="grid gap-6 md:grid-cols-2">
        <BusinessInsights />
        <TopProductsList />
      </div>

      {/* Alertas de Estoque */}
      <div className="grid gap-6">
        <StockAlerts />
      </div>
    </div>
  );
}