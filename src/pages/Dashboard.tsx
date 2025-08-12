import { MetricCard } from "@/components/dashboard/MetricCard";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { RecentSales } from "@/components/dashboard/RecentSales";
import { 
  DollarSign, 
  Users, 
  CreditCard, 
  Activity,
  Package,
  AlertTriangle
} from "lucide-react";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Visão geral do seu negócio
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Receita Total"
          value="R$ 45.231,89"
          change="+20.1% do mês anterior"
          changeType="positive"
          icon={DollarSign}
        />
        <MetricCard
          title="Vendas"
          value="+2350"
          change="+180.1% do mês anterior"
          changeType="positive"
          icon={CreditCard}
        />
        <MetricCard
          title="Clientes Ativos"
          value="+12.234"
          change="+19% do mês anterior"
          changeType="positive"
          icon={Users}
        />
        <MetricCard
          title="Produtos em Estoque"
          value="573"
          change="12 produtos em baixo estoque"
          changeType="negative"
          icon={Package}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <SalesChart />
        <RecentSales />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          title="Ticket Médio"
          value="R$ 142,35"
          change="+5.2% do mês anterior"
          changeType="positive"
          icon={Activity}
          className="bg-gradient-primary text-white [&_*]:text-white"
        />
        <MetricCard
          title="Produtos Mais Vendidos"
          value="127"
          change="Smartphone XYZ"
          changeType="neutral"
          icon={Package}
          className="bg-gradient-secondary text-white [&_*]:text-white"
        />
        <MetricCard
          title="Alertas"
          value="3"
          change="Produtos com estoque baixo"
          changeType="negative"
          icon={AlertTriangle}
        />
      </div>
    </div>
  );
}