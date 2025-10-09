import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, DollarSign, TrendingUp, TrendingDown, Edit, Trash2, AlertTriangle, Power, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFixedCosts, useCostsSummary } from '@/hooks/use-fixed-costs';
import { FixedCost, CreateFixedCostRequest } from '@/services/fixed-costs.service';
import { safeToFixed } from '@/lib/number-utils';

export function FinancialTab() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingCost, setEditingCost] = useState<FixedCost | null>(null);
  const [costToDelete, setCostToDelete] = useState<FixedCost | null>(null);

  const { toast } = useToast();

  // Usar hooks para API
  const {
    fixedCosts,
    isLoading,
    createCost,
    updateCost,
    deleteCost,
    toggleStatus,
    isCreating,
    isUpdating,
    isDeleting,
  } = useFixedCosts();

  const { summary } = useCostsSummary();

  const handleSaveCost = async (data: CreateFixedCostRequest) => {
    try {
      if (editingCost) {
        // Editar custo existente
        await updateCost(editingCost.id, data);
      } else {
        // Criar novo custo
        await createCost(data);
      }

      setDialogOpen(false);
      setEditingCost(null);
    } catch (error) {
      // Erro já tratado no hook
      console.error('Error saving cost:', error);
    }
  };

  const handleDeleteCost = (cost: FixedCost) => {
    setCostToDelete(cost);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteCost = async () => {
    if (!costToDelete) return;

    try {
      await deleteCost(costToDelete.id);
      setDeleteDialogOpen(false);
      setCostToDelete(null);
    } catch (error) {
      // Erro já tratado no hook
      console.error('Error deleting cost:', error);
    }
  };

  const handleToggleStatus = async (cost: FixedCost) => {
    try {
      await toggleStatus(cost.id);
    } catch (error) {
      // Erro já tratado no hook
      console.error('Error toggling status:', error);
    }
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

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-sm text-muted-foreground">Carregando custos...</p>
          </div>
        </div>
      ) : (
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
                  <Button onClick={() => setEditingCost(null)} disabled={isCreating}>
                    <Plus className="h-4 w-4 mr-2" />
                    {isCreating ? 'Criando...' : 'Novo Custo'}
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
                              disabled={isUpdating}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleToggleStatus(cost)}
                              disabled={isUpdating}
                              title={cost.isActive ? 'Desativar custo' : 'Ativar custo'}
                            >
                              <Power className={`h-4 w-4 ${cost.isActive ? 'text-green-600' : 'text-gray-400'}`} />
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeleteCost(cost)}
                              disabled={isDeleting}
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
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Excluir Custo Fixo
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Tem certeza que deseja excluir o custo <strong>"{costToDelete?.name}"</strong>?
            </p>

            {costToDelete && (
              <div className="bg-gray-50 p-3 rounded-lg space-y-1">
                <p className="text-sm"><strong>Nome:</strong> {costToDelete.name}</p>
                <p className="text-sm"><strong>Valor:</strong> R$ {safeToFixed(costToDelete.amount, 2)}</p>
                <p className="text-sm"><strong>Frequência:</strong> {getFrequencyLabel(costToDelete.frequency)}</p>
                <p className="text-sm"><strong>Categoria:</strong> {getCategoryLabel(costToDelete.category)}</p>
              </div>
            )}

            <p className="text-xs text-red-600">
              ⚠️ Esta ação não pode ser desfeita e afetará os cálculos de custos.
            </p>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteDialogOpen(false);
                  setCostToDelete(null);
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={confirmDeleteCost}
                variant="destructive"
                className="flex-1"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Excluir
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Componente do formulário
interface CostFormProps {
  cost: FixedCost | null;
  onSave: (data: CreateFixedCostRequest) => void;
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
          <Input
            id="amount"
            type="number"
            step="0.01"
            min="0"
            value={formData.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
            placeholder="0.00"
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
