import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const recentSales = [
  {
    name: "Maria Silva",
    email: "maria@email.com",
    amount: "R$ 127,50",
  },
  {
    name: "João Santos",
    email: "joao@email.com",
    amount: "R$ 89,90",
  },
  {
    name: "Ana Costa",
    email: "ana@email.com",
    amount: "R$ 234,00",
  },
  {
    name: "Pedro Lima",
    email: "pedro@email.com",
    amount: "R$ 156,75",
  },
  {
    name: "Carla Dias",
    email: "carla@email.com",
    amount: "R$ 98,20",
  },
];

export function RecentSales() {
  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle>Vendas Recentes</CardTitle>
        <CardDescription>
          Você fez 265 vendas este mês.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          {recentSales.map((sale, index) => (
            <div key={index} className="flex items-center">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-gradient-primary text-white">
                  {sale.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="ml-4 space-y-1">
                <p className="text-sm font-medium leading-none">{sale.name}</p>
                <p className="text-sm text-muted-foreground">
                  {sale.email}
                </p>
              </div>
              <div className="ml-auto font-medium">{sale.amount}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}