import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, Package, TrendingDown, TrendingUp } from "lucide-react";

const estoqueData = [
  {
    produto: "Smartphone XYZ",
    categoria: "Eletrônicos",
    estoque: 45,
    minimo: 20,
    maximo: 100,
    status: "ok",
    ultimaMovimentacao: "2 dias atrás"
  },
  {
    produto: "Notebook ABC",
    categoria: "Informática", 
    estoque: 12,
    minimo: 15,
    maximo: 50,
    status: "baixo",
    ultimaMovimentacao: "1 dia atrás"
  },
  {
    produto: "Fone de Ouvido",
    categoria: "Acessórios",
    estoque: 3,
    minimo: 10,
    maximo: 30,
    status: "critico",
    ultimaMovimentacao: "3 horas atrás"
  },
  {
    produto: "Mouse Gamer",
    categoria: "Periféricos",
    estoque: 28,
    minimo: 15,
    maximo: 40,
    status: "ok",
    ultimaMovimentacao: "1 dia atrás"
  }
];

export default function Estoque() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Controle de Estoque</h2>
        <p className="text-muted-foreground">
          Monitore e gerencie seu estoque em tempo real
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Produtos
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">88</div>
            <p className="text-xs text-muted-foreground">
              unidades em estoque
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Estoque Baixo
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">2</div>
            <p className="text-xs text-muted-foreground">
              produtos precisam reposição
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Valor do Estoque
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 45.230</div>
            <p className="text-xs text-muted-foreground">
              valor total investido
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Status do Estoque</CardTitle>
          <CardDescription>
            Acompanhe os níveis de estoque de cada produto
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {estoqueData.map((item, index) => {
              const percentage = (item.estoque / item.maximo) * 100;
              const getStatusColor = () => {
                if (item.status === "critico") return "text-destructive";
                if (item.status === "baixo") return "text-warning";
                return "text-success";
              };
              
              const getStatusBadge = () => {
                if (item.status === "critico") return "destructive";
                if (item.status === "baixo") return "secondary";
                return "default";
              };

              return (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{item.produto}</p>
                        <p className="text-sm text-muted-foreground">{item.categoria}</p>
                      </div>
                      <Badge variant={getStatusBadge()}>
                        {item.status === "critico" ? "Crítico" : 
                         item.status === "baixo" ? "Baixo" : "Normal"}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Estoque atual: <span className={getStatusColor()}>{item.estoque}</span></span>
                        <span>Mín: {item.minimo} | Máx: {item.maximo}</span>
                      </div>
                      <Progress 
                        value={percentage} 
                        className="h-2"
                      />
                    </div>
                    
                    <p className="text-xs text-muted-foreground">
                      Última movimentação: {item.ultimaMovimentacao}
                    </p>
                  </div>
                  
                  <div className="ml-4 flex gap-2">
                    {item.status !== "ok" && (
                      <Button size="sm" variant="outline" className="text-primary">
                        Repor
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      Detalhes
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}