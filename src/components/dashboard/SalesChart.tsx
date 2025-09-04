import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { salesService } from '@/services/sales.service';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface SalesChartProps {
  className?: string;
}

interface ChartData {
  month: string;
  sales: number;
  revenue: number;
}

export function SalesChart({ className }: SalesChartProps) {
  const { data: chartData, isLoading, error } = useQuery({
    queryKey: ['dashboard', 'sales-chart'],
    queryFn: async () => {
      // Buscar dados dos últimos 6 meses
      const months = [];
      const currentDate = new Date();

      for (let i = 5; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - i + 1, 1);

        const salesData = await salesService.getSalesStatistics({
          startDate: date.toISOString(),
          endDate: nextMonth.toISOString()
        });

        months.push({
          month: date.toLocaleDateString('pt-BR', { month: 'short' }),
          sales: salesData.data?.totalSales || 0,
          revenue: salesData.data?.totalRevenue || 0,
        });
      }

      return months;
    },
    staleTime: 10 * 60 * 1000, // 10 minutos
  });

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Vendas e Receita</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Carregando gráfico...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Vendas e Receita</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="text-red-500">Erro ao carregar dados do gráfico</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Acompanhamento das vendas e receita</CardTitle>
        <p className="text-sm text-muted-foreground">
          Últimos 6 meses
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip
                formatter={(value, name) => [
                  name === 'revenue' ? `R$ ${Number(value).toLocaleString('pt-BR')}` : value,
                  name === 'revenue' ? 'Receita' : 'Vendas'
                ]}
                labelFormatter={(label) => `Mês: ${label}`}
              />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="sales"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Vendas"
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="revenue"
                stroke="#ef4444"
                strokeWidth={2}
                name="Receita"
                dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}