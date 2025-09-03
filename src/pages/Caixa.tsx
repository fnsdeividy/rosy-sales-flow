import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  Wallet,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Loader2,
  Edit,
  Trash2,
  ShoppingCart,
  Clock,
  Lock,
  Unlock,
  Receipt,
  Calendar,
  Filter,
  Monitor
} from "lucide-react";
import { useCashFlow } from "@/hooks/use-cashflow";
import { useSales } from "@/hooks/use-sales";
import { Transaction, CreateTransactionRequest, UpdateTransactionRequest } from "@/services/cashflow.service";
import { Sale } from "@/services/sales.service";
import { TransactionModal } from "@/components/cashflow/TransactionModal";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "react-router-dom";

export default function Caixa() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [cashRegisterStatus, setCashRegisterStatus] = useState<'open' | 'closed'>('open');
  const [openingBalance, setOpeningBalance] = useState(0);

  const {
    transactions,
    isLoading,
    error,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    isCreating,
    isUpdating,
    isDeleting,
    refetch
  } = useCashFlow();

  const {
    sales,
    isLoading: salesLoading
  } = useSales();

  // Filtrar dados do dia selecionado
  const todaySales = sales.filter(sale =>
    new Date(sale.createdAt).toISOString().split('T')[0] === selectedDate &&
    sale.status === 'completed'
  );

  const todayTransactions = transactions.filter(transaction =>
    new Date(transaction.date).toISOString().split('T')[0] === selectedDate
  );

  // Cálculos do dia
  const totalSales = todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const salesByPaymentMethod = todaySales.reduce((acc, sale) => {
    acc[sale.paymentMethod] = (acc[sale.paymentMethod] || 0) + sale.total;
    return acc;
  }, {} as Record<string, number>);

  const cashSales = salesByPaymentMethod.cash || 0;
  const cardSales = (salesByPaymentMethod.credit_card || 0) + (salesByPaymentMethod.debit_card || 0);
  const pixSales = salesByPaymentMethod.pix || 0;

  const totalIncome = todayTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = todayTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const expectedCash = openingBalance + cashSales + totalIncome - totalExpenses;
  const actualCash = openingBalance; // Em um sistema real, isso viria de uma contagem física

  const filteredTransactions = transactions.filter((transaction) =>
    transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteTransaction = (transaction: Transaction) => {
    setTransactionToDelete(transaction);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteTransaction = async () => {
    if (!transactionToDelete) return;

    try {
      await deleteTransaction(transactionToDelete.id);
    } catch (error) {
      console.error("Erro ao excluir transação:", error);
    } finally {
      setIsDeleteModalOpen(false);
      setTransactionToDelete(null);
    }
  };

  const cancelDeleteTransaction = () => {
    setIsDeleteModalOpen(false);
    setTransactionToDelete(null);
  };

  const handleCreateTransaction = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleSaveTransaction = async (data: CreateTransactionRequest | UpdateTransactionRequest) => {
    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, data as UpdateTransactionRequest);
      } else {
        await createTransaction(data as CreateTransactionRequest);
      }
      setIsModalOpen(false);
      setEditingTransaction(null);
    } catch (error) {
      console.error("Erro ao salvar transação:", error);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-destructive mb-4">Erro ao carregar transações: {error}</p>
          <Button onClick={() => window.location.reload()}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header com Status do Caixa */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Caixa</h2>
          <p className="text-muted-foreground">
            Controle de caixa e movimentações diárias
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Badge variant={cashRegisterStatus === 'open' ? 'default' : 'secondary'}>
              {cashRegisterStatus === 'open' ? (
                <>
                  <Unlock className="w-3 h-3 mr-1" />
                  Caixa Aberto
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 mr-1" />
                  Caixa Fechado
                </>
              )}
            </Badge>
          </div>
          <Button
            className="bg-green-600 hover:bg-green-700 text-white"
            onClick={() => navigate('/caixa-registradora')}
          >
            <Monitor className="mr-2 h-4 w-4" />
            Abrir Caixa Registradora
          </Button>
          <Button
            className="bg-gradient-primary hover:opacity-90"
            onClick={handleCreateTransaction}
            disabled={cashRegisterStatus === 'closed'}
          >
            <Plus className="mr-2 h-4 w-4" />
            Nova Movimentação
          </Button>
        </div>
      </div>

      {/* Filtros de Data */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Data</label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Buscar</label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar movimentações..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cards de Estatísticas do Dia */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Vendas do Dia
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              R$ {totalSales.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {todaySales.length} vendas realizadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Dinheiro
            </CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              R$ {cashSales.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              vendas em dinheiro
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Cartão
            </CardTitle>
            <Receipt className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              R$ {cardSales.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              vendas no cartão
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              PIX
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              R$ {pixSales.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              vendas via PIX
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Resumo de Caixa */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Saldo Esperado
            </CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              R$ {expectedCash.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              saldo calculado
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Entradas
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              R$ {totalIncome.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              movimentações de entrada
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Saídas
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              R$ {totalExpenses.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              movimentações de saída
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Movimentações do Dia */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Movimentações do Dia
          </CardTitle>
          <CardDescription>
            Transações e movimentações de caixa do dia selecionado
          </CardDescription>
        </CardHeader>
        <CardContent>

          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="ml-2">Carregando movimentações...</span>
            </div>
          ) : (
            <div className="space-y-3">
              {todayTransactions
                .filter((transaction) =>
                  transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  transaction.category.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${transaction.type === 'income' ? 'bg-success' : 'bg-destructive'}`} />
                        <div>
                          <p className="font-medium">{transaction.description}</p>
                          <p className="text-sm text-muted-foreground">{transaction.category}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`font-semibold ${transaction.type === 'income' ? 'text-success' : 'text-destructive'}`}>
                        {transaction.type === 'income' ? '+' : '-'} R$ {transaction.amount.toFixed(2)}
                      </span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditTransaction(transaction)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDeleteTransaction(transaction)}
                          disabled={isDeleting}
                        >
                          {isDeleting ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Trash2 className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {!isLoading && todayTransactions.length === 0 && (
            <div className="text-center py-8">
              <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <h3 className="text-sm font-medium mb-1">Nenhuma movimentação hoje</h3>
              <p className="text-xs text-muted-foreground">
                Não há transações registradas para este dia
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Transação */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveTransaction}
        transaction={editingTransaction}
        isLoading={isCreating || isUpdating}
      />

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={cancelDeleteTransaction}
        onConfirm={confirmDeleteTransaction}
        title="Excluir Transação"
        description={`Tem certeza que deseja excluir a transação "${transactionToDelete?.description}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="destructive"
        isLoading={isDeleting}
      />
    </div>
  );
}
