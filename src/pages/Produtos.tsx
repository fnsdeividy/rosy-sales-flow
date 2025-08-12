import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Package, Edit, Trash2 } from "lucide-react";

const produtos = [
  {
    id: 1,
    nome: "Smartphone XYZ",
    categoria: "Eletrônicos",
    preco: 899.90,
    estoque: 45,
    status: "Ativo"
  },
  {
    id: 2,
    nome: "Notebook ABC",
    categoria: "Informática",
    preco: 2499.99,
    estoque: 12,
    status: "Ativo"
  },
  {
    id: 3,
    nome: "Fone de Ouvido",
    categoria: "Acessórios",
    preco: 159.90,
    estoque: 3,
    status: "Baixo Estoque"
  },
  {
    id: 4,
    nome: "Mouse Gamer",
    categoria: "Periféricos",
    preco: 89.90,
    estoque: 28,
    status: "Ativo"
  }
];

export default function Produtos() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Produtos</h2>
          <p className="text-muted-foreground">
            Gerencie seu catálogo de produtos
          </p>
        </div>
        <Button className="bg-gradient-primary hover:opacity-90">
          <Plus className="mr-2 h-4 w-4" />
          Novo Produto
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>
            Encontre produtos específicos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar produtos..."
                  className="pl-8"
                />
              </div>
            </div>
            <Button variant="outline">
              Filtros Avançados
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {produtos.map((produto) => (
          <Card key={produto.id} className="transition-all hover:shadow-elegant hover:-translate-y-1">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <Package className="h-8 w-8 text-muted-foreground" />
                <Badge 
                  variant={produto.status === "Ativo" ? "default" : "destructive"}
                  className={produto.status === "Ativo" ? "bg-success" : ""}
                >
                  {produto.status}
                </Badge>
              </div>
              <CardTitle className="text-lg">{produto.nome}</CardTitle>
              <CardDescription>{produto.categoria}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Preço:</span>
                <span className="font-semibold text-lg">
                  R$ {produto.preco.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Estoque:</span>
                <span className={`font-medium ${produto.estoque < 10 ? 'text-destructive' : 'text-success'}`}>
                  {produto.estoque} unidades
                </span>
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <Edit className="mr-1 h-3 w-3" />
                  Editar
                </Button>
                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}