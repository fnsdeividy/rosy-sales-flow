import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const data = [
  {
    name: "Jan",
    vendas: 4000,
    lucro: 2400,
  },
  {
    name: "Fev",
    vendas: 3000,
    lucro: 1398,
  },
  {
    name: "Mar",
    vendas: 2000,
    lucro: 9800,
  },
  {
    name: "Abr",
    vendas: 2780,
    lucro: 3908,
  },
  {
    name: "Mai",
    vendas: 1890,
    lucro: 4800,
  },
  {
    name: "Jun",
    vendas: 2390,
    lucro: 3800,
  },
];

export function SalesChart() {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Vendas e Lucros</CardTitle>
        <CardDescription>
          Acompanhamento das vendas e lucros dos últimos 6 meses
        </CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `R$${value}`}
            />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="vendas"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="lucro"
              stroke="hsl(var(--secondary))"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}