import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useDashboardMetrics } from '@/hooks/use-dashboard-metrics';
import { formatCurrency } from '@/lib/utils';
import { safeToFixed } from '@/lib/number-utils';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Info,
  DollarSign,
  Package,
  Users,
  Activity
} from 'lucide-react';

interface BusinessInsightsProps {
  className?: string;
}

interface Insight {
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  action?: string;
}

export function BusinessInsights({ className }: BusinessInsightsProps) {
  const { metrics, isLoading } = useDashboardMetrics();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Insights do Negócio</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 w-3/4 bg-muted rounded mb-2" />
                <div className="h-3 w-full bg-muted rounded" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!metrics) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Insights do Negócio</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            Nenhum insight disponível
          </div>
        </CardContent>
      </Card>
    );
  }

  const insights: Insight[] = [];

  // Análise de vendas
  if (metrics.sales.salesGrowth > 0) {
    insights.push({
      type: 'success',
      title: 'Crescimento Positivo',
      description: `Suas vendas cresceram ${safeToFixed(metrics.sales.salesGrowth, 1)}% em relação ao mês anterior. Continue assim!`,
      icon: TrendingUp,
    });
  } else if (metrics.sales.salesGrowth < 0) {
    insights.push({
      type: 'warning',
      title: 'Queda nas Vendas',
      description: `Suas vendas diminuíram ${safeToFixed(Math.abs(metrics.sales.salesGrowth), 1)}% em relação ao mês anterior. Considere estratégias de marketing.`,
      icon: TrendingDown,
    });
  }

  // Análise de estoque
  if (metrics.stock.lowStockItems > 0) {
    insights.push({
      type: 'warning',
      title: 'Estoque Baixo',
      description: `${metrics.stock.lowStockItems} produtos estão com estoque baixo. Considere fazer um novo pedido.`,
      icon: Package,
      action: 'Ver produtos com estoque baixo',
    });
  }

  if (metrics.stock.outOfStockItems > 0) {
    insights.push({
      type: 'error',
      title: 'Produtos Sem Estoque',
      description: `${metrics.stock.outOfStockItems} produtos estão sem estoque. Urgente: reabastecer!`,
      icon: AlertTriangle,
      action: 'Ver produtos sem estoque',
    });
  }

  // Análise de pedidos pendentes
  if (metrics.sales.pendingOrders > 5) {
    insights.push({
      type: 'warning',
      title: 'Muitos Pedidos Pendentes',
      description: `Você tem ${metrics.sales.pendingOrders} pedidos pendentes. Considere processar mais rapidamente.`,
      icon: Activity,
      action: 'Ver pedidos pendentes',
    });
  } else if (metrics.sales.pendingOrders === 0) {
    insights.push({
      type: 'success',
      title: 'Todos os Pedidos Processados',
      description: 'Excelente! Todos os pedidos estão processados.',
      icon: CheckCircle,
    });
  }

  // Análise de fluxo de caixa
  if (metrics.cashflow.netCashFlow > 0) {
    insights.push({
      type: 'success',
      title: 'Fluxo de Caixa Positivo',
      description: `Seu fluxo de caixa está positivo em ${formatCurrency(metrics.cashflow.netCashFlow)} este mês.`,
      icon: DollarSign,
    });
  } else if (metrics.cashflow.netCashFlow < 0) {
    insights.push({
      type: 'error',
      title: 'Fluxo de Caixa Negativo',
      description: `Atenção: seu fluxo de caixa está negativo em ${formatCurrency(Math.abs(metrics.cashflow.netCashFlow))}.`,
      icon: TrendingDown,
    });
  }

  // Análise de ticket médio
  if (metrics.sales.averageTicket > 100) {
    insights.push({
      type: 'success',
      title: 'Ticket Médio Alto',
      description: `Seu ticket médio de ${formatCurrency(metrics.sales.averageTicket)} está acima da média. Ótimo trabalho!`,
      icon: TrendingUp,
    });
  }

  // Análise de clientes
  if (metrics.customers.activeCustomers > 0) {
    insights.push({
      type: 'info',
      title: 'Base de Clientes',
      description: `Você tem ${metrics.customers.activeCustomers} clientes ativos. Considere estratégias de fidelização.`,
      icon: Users,
    });
  }

  const getInsightIcon = (type: Insight['type']) => {
    switch (type) {
      case 'success':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'error':
        return 'text-red-600';
      case 'info':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  const getInsightBadgeColor = (type: Insight['type']) => {
    switch (type) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'info':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Insights do Negócio</CardTitle>
        <p className="text-sm text-muted-foreground">
          Análises automáticas baseadas nos seus dados
        </p>
      </CardHeader>
      <CardContent>
        {insights.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <Info className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
            <p>Nenhum insight disponível no momento</p>
          </div>
        ) : (
          <div className="space-y-4">
            {insights.map((insight, index) => (
              <Alert key={index} className="border-l-4 border-l-current">
                <insight.icon className={`h-4 w-4 ${getInsightIcon(insight.type)}`} />
                <AlertDescription>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold">{insight.title}</h4>
                        <Badge className={getInsightBadgeColor(insight.type)}>
                          {insight.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {insight.description}
                      </p>
                      {insight.action && (
                        <button className="text-sm text-primary hover:underline mt-1">
                          {insight.action}
                        </button>
                      )}
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
