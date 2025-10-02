import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MoneyQuantityInput } from '@/components/ui/quantity-input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, DollarSign, TrendingUp, TrendingDown, Edit, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { safeToFixed } from '@/lib/number-utils';

interface FixedCost {
  id: string;
  name: string;
  description: string;
  amount: number;
  frequency: 'monthly' | 'daily' | 'yearly';
  category: 'overhead' | 'labor' | 'utilities' | 'rent' | 'other';
  isActive: boolean;
  createdAt: Date;
}

interface CostSummary {
  totalMonthly: number;
  totalDaily: number;
  totalYearly: number;
  byCategory: Record<string, number>;
}

export function FinancialTab() {
  const [fixedCosts, setFixedCosts] = useState<FixedCost[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCost, setEditingCost] = useState<FixedCost | null>(null);
  const [summary, setSummary] = useState<CostSummary | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    loadFixedCosts();
  }, []);

  useEffect(() => {
    calculateSummary();
  }, [fixedCosts]);

  const loadFixedCosts = () => {
    // Simular dados - em produção viria da API
    const mockCosts: FixedCost[] = [
      {
        id: '1',
        name: 'Aluguel da Fábrica',
        description: 'Aluguel mensal do espaço de produção',
        amount: 2500.00,
        frequency: 'monthly',
        category: 'rent',
        isActive: true,
        createdAt: new Date()
      },
      {
        id: '2',
        name: 'Energia Elétrica',
        description: 'Conta de luz da produção',
        amount: 800.00,
        frequency: 'monthly',
        category: 'utilities',
        isActive: true,
        createdAt: new Date()
      },
      {
        id: '3',
        name: 'Salário Operador',
        description: 'Salário do operador de produção',
        amount: 2200.00,
        frequency: 'monthly',
        category: 'labor',
        isActive: true,
        createdAt: new Date()
      }
    ];
    setFixedCosts(mockCosts);
  };

  const calculateSummary = () => {
    const summary: CostSummary = {
      totalMonthly: 0,
      totalDaily: 0,
      totalYearly: 0,
      byCategory: {}
    };

    fixedCosts.forEach(cost => {
      if (!cost.isActive) return;

      let monthlyAmount = 0;
      switch (cost.frequency) {
        case 'monthly':
          monthlyAmount = cost.amount;
          break;
        case 'daily':
          monthlyAmount = cost.amount * 30;
          break;
        case 'yearly':
          monthlyAmount = cost.amount / 12;
          break;
      }

      summary.totalMonthly += monthlyAmount;
      summary.totalDaily += monthlyAmount / 30;
      summary.totalYearly += monthlyAmount * 12;

      if (!summary.byCategory[cost.category]) {
        summary.byCategory[cost.category] = 0;
      }
      summary.byCategory[cost.category] += monthlyAmount;
    });

    setSummary(summary);
  };

  const handleSaveCost = (data: Omit<FixedCost, 'id' | 'createdAt'>) => {
    if (editingCost) {
      // Editar custo existente
      setFixedCosts(prev => prev.map(cost =>
        cost.id === editingCost.id
          ? { ...cost, ...data }
          : cost
      ));
      toast({
        title: 'Sucesso',
        description: 'Custo atualizado com sucesso',
      });
    } else {
      // Criar novo custo
      const newCost: FixedCost = {
        ...data,
        id: Date.now().toString(),
        createdAt: new Date()
      };
      setFixedCosts(prev => [...prev, newCost]);
      toast({
        title: 'Sucesso',
        description: 'Custo adicionado com sucesso',
      });
    }

    setDialogOpen(false);
    setEditingCost(null);
  };

  const handleDeleteCost = (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este custo?')) return;

    setFixedCosts(prev => prev.filter(cost => cost.id !== id));
    toast({
      title: 'Sucesso',
      description: 'Custo excluído com sucesso',
    });
  };

  const getCategoryLabel = (category: string) => {
    const labels = {
      overhead: 'Overhead',
      labor: 'Mão de Obra',
      utilities: 'Utilidades',
      rent: 'Aluguel',
      other: 'Outros'
    };
    return labels[category as keyof typeof labels] || category;
  };

  const getFrequencyLabel = (frequency: string) => {
    const labels = {
      monthly: 'Mensal',
      daily: 'Diário',
      yearly: 'Anual'
    };
    return labels[frequency as keyof typeof labels] || frequency;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Financeiro</h2>
        <p className="text-muted-foreground">
          Análise e controle de despesas operacionais e custos fixos
        </p>
      </div>

      <div className="space-y-6">
        {/* Resumo de Custos */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Custo Diário</p>
                    <p className="text-lg font-semibold">R$ {safeToFixed(summary.totalDaily, 2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Custo Mensal</p>
                    <p className="text-lg font-semibold">R$ {safeToFixed(summary.totalMonthly, 2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-orange-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Custo Anual</p>
                    <p className="text-lg font-semibold">R$ {safeToFixed(summary.totalYearly, 2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-purple-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Overhead/Hora</p>
                    <p className="text-lg font-semibold">R$ {safeToFixed(summary.totalDaily / 8, 2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Custos por Categoria */}
        {summary && (
          <Card>
            <CardHeader>
              <CardTitle>Custos por Categoria (Mensal)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {Object.entries(summary.byCategory).map(([category, amount]) => (
                  <div key={category} className="text-center">
                    <p className="text-sm text-muted-foreground">{getCategoryLabel(category)}</p>
                    <p className="text-lg font-semibold">R$ {safeToFixed(amount, 2)}</p>
                    <p className="text-xs text-muted-foreground">
                      {((amount / summary.totalMonthly) * 100).toFixed(1)}%
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Lista de Custos Fixos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Custos Fixos</CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingCost(null)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Custo
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingCost ? 'Editar Custo' : 'Novo Custo Fixo'}
                  </DialogTitle>
                </DialogHeader>
                <CostForm
                  cost={editingCost}
                  onSave={handleSaveCost}
                  onCancel={() => {
                    setDialogOpen(false);
                    setEditingCost(null);
                  }}
                />
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Frequência</TableHead>
                  <TableHead>Mensal</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fixedCosts.map((cost) => {
                  let monthlyAmount = 0;
                  switch (cost.frequency) {
                    case 'monthly':
                      monthlyAmount = cost.amount;
                      break;
                    case 'daily':
                      monthlyAmount = cost.amount * 30;
                      break;
                    case 'yearly':
                      monthlyAmount = cost.amount / 12;
                      break;
                  }

                  return (
                    <TableRow key={cost.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{cost.name}</p>
                          <p className="text-sm text-muted-foreground">{cost.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {getCategoryLabel(cost.category)}
                        </Badge>
                      </TableCell>
                      <TableCell>R$ {safeToFixed(cost.amount, 2)}</TableCell>
                      <TableCell>{getFrequencyLabel(cost.frequency)}</TableCell>
                      <TableCell className="font-medium">
                        R$ {safeToFixed(monthlyAmount, 2)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={cost.isActive ? 'default' : 'secondary'}>
                          {cost.isActive ? 'Ativo' : 'Inativo'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingCost(cost);
                              setDialogOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteCost(cost.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Componente do formulário
interface CostFormProps {
  cost: FixedCost | null;
  onSave: (data: Omit<FixedCost, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

function CostForm({ cost, onSave, onCancel }: CostFormProps) {
  const [formData, setFormData] = useState({
    name: cost?.name || '',
    description: cost?.description || '',
    amount: cost?.amount?.toString() || '',
    frequency: cost?.frequency || 'monthly',
    category: cost?.category || 'other',
    isActive: cost?.isActive ?? true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onSave({
      name: formData.name,
      description: formData.description,
      amount: parseFloat(formData.amount),
      frequency: formData.frequency as any,
      category: formData.category as any,
      isActive: formData.isActive
    });
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome do Custo *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          placeholder="Ex: Aluguel da Fábrica"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Descrição detalhada do custo"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Valor (R$) *</Label>
          <MoneyQuantityInput
            id="amount"
            value={formData.amount}
            onChange={(value) => handleChange('amount', value)}
            min={0}
            placeholder="0.00"
            //quickValues={[50, 100, 250, 500, 1000, 2500]} //
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="frequency">Frequência *</Label>
          <Select
            value={formData.frequency}
            onValueChange={(value) => handleChange('frequency', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Diário</SelectItem>
              <SelectItem value="monthly">Mensal</SelectItem>
              <SelectItem value="yearly">Anual</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Categoria *</Label>
        <Select
          value={formData.category}
          onValueChange={(value) => handleChange('category', value)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="overhead">Overhead</SelectItem>
            <SelectItem value="labor">Mão de Obra</SelectItem>
            <SelectItem value="utilities">Utilidades</SelectItem>
            <SelectItem value="rent">Aluguel</SelectItem>
            <SelectItem value="other">Outros</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="isActive"
          checked={formData.isActive}
          onChange={(e) => handleChange('isActive', e.target.checked)}
        />
        <Label htmlFor="isActive">Custo ativo</Label>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">
          {cost ? 'Atualizar' : 'Adicionar'} Custo
        </Button>
      </div>
    </form>
  );
}
