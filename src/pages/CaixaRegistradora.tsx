import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { safeToFixed } from "@/lib/number-utils";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Percent,
  CreditCard,
  DollarSign,
  Smartphone,
  Receipt,
  Check,
  X,
  Scan,
  Star,
  LogIn,
  LogOut,
  ArrowDown,
  User,
  Lock,
  Unlock
} from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import { useSales } from "@/hooks/use-sales";
import { useCashFlow } from "@/hooks/use-cashflow";
import { useCustomers, useCustomerMutations, useCustomerSearch } from "@/hooks/use-customers";
import { useStores } from "@/hooks/use-stores";
import { Product } from "@/services/products.service";
import { CreateSaleRequest } from "@/services/sales.service";
import { CreateTransactionRequest } from "@/services/cashflow.service";
import { Customer } from "@/services/customers.service";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth-context";
import { useNavigate } from "react-router-dom";
import { CardDescription } from "@/components/ui/card";
import { useQueryClient } from '@tanstack/react-query';

interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  total: number;
}

export default function CaixaRegistradora() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'cash' | 'credit_card' | 'debit_card' | 'pix'>('cash');
  const [discount, setDiscount] = useState(0);
  const [cashReceived, setCashReceived] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerSearchTerm, setCustomerSearchTerm] = useState("");
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Novo cliente form
  const [newCustomer, setNewCustomer] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  // Estados para operações de caixa - com persistência localStorage
  const [cashRegisterStatus, setCashRegisterStatus] = useState<'open' | 'closed'>(() => {
    const saved = localStorage.getItem('cashRegisterStatus');
    return (saved as 'open' | 'closed') || 'closed';
  });
  const [openingBalance, setOpeningBalance] = useState(() => {
    const saved = localStorage.getItem('openingBalance');
    return saved ? parseFloat(saved) : 0;
  });
  const [isOpeningModalOpen, setIsOpeningModalOpen] = useState(false);
  const [isClosingModalOpen, setIsClosingModalOpen] = useState(false);
  const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState(false);
  const [isBleedingModalOpen, setIsBleedingModalOpen] = useState(false);
  const [openingAmount, setOpeningAmount] = useState("");
  const [closingAmount, setClosingAmount] = useState("");
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [withdrawalReason, setWithdrawalReason] = useState("");
  const [bleedingAmount, setBleedingAmount] = useState("");
  const [bleedingReason, setBleedingReason] = useState("");

  const { products, isLoading: productsLoading } = useProducts();
  const { createSale, isCreating, sales } = useSales();
  const { createTransaction, transactions, refetch } = useCashFlow();
  const { customers } = useCustomers(1, 100, { isActive: true });
  const { stores } = useStores({ isActive: true });
  const { searchResults, isSearching, searchByName, clearSearch } = useCustomerSearch();
  const customerMutations = useCustomerMutations();



  // Filtrar produtos baseado na busca e disponibilidade
  const filteredProducts = products.filter(product =>
    product.isActive && product.price && product.price > 0 && (
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.barcode?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // Calcular totais
  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal - discountAmount;
  const change = cashReceived - total;

  // Verificar se cliente é uma loja
  const isCustomerStore = (customer: Customer | null): boolean => {
    if (!customer) return false;
    const customerName = `${customer.firstName} ${customer.lastName}`.toLowerCase();
    return stores.some(store => 
      store.name.toLowerCase() === customerName ||
      customer.email?.toLowerCase() === store.email?.toLowerCase()
    );
  };

  // Obter preço do produto (preço de venda ou custo se for loja)
  const getProductPrice = (product: Product): number => {
    const isStore = isCustomerStore(selectedCustomer);
    if (isStore && product.costPrice && product.costPrice > 0) {
      return product.costPrice;
    }
    return product.price || 0;
  };

  // Adicionar produto ao carrinho
  const addToCart = (product: Product) => {
    // Verificar se o produto está ativo
    if (!product.isActive) {
      toast({
        title: "Produto indisponível",
        description: "Este produto está inativo e não pode ser vendido.",
        variant: "destructive"
      });
      return;
    }

    const price = getProductPrice(product);

    if (!price || price <= 0) {
      toast({
        title: "Produto sem preço",
        description: "Este produto não possui preço de venda definido.",
        variant: "destructive"
      });
      return;
    }

    const existingItem = cart.find(item => item.product.id === product.id);

    if (existingItem) {
      updateQuantity(product.id, existingItem.quantity + 1);
    } else {
      const newItem: CartItem = {
        product,
        quantity: 1,
        unitPrice: price,
        total: price
      };
      setCart([...cart, newItem]);
    }
  };

  // Atualizar quantidade
  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(cart.map(item => {
      if (item.product.id === productId) {
        const price = getProductPrice(item.product);
        return {
          ...item,
          quantity,
          unitPrice: price,
          total: price * quantity
        };
      }
      return item;
    }));
  };

  // Atualizar preços quando cliente mudar
  useEffect(() => {
    if (selectedCustomer && cart.length > 0) {
      setCart(prevCart => prevCart.map(item => {
        const price = getProductPrice(item.product);
        return {
          ...item,
          unitPrice: price,
          total: price * item.quantity
        };
      }));
      setCustomerName(`${selectedCustomer.firstName} ${selectedCustomer.lastName}`);
    } else if (!selectedCustomer) {
      setCustomerName("");
    }
  }, [selectedCustomer]);

  // Buscar clientes
  useEffect(() => {
    if (customerSearchTerm.trim()) {
      searchByName(customerSearchTerm);
    } else {
      clearSearch();
    }
  }, [customerSearchTerm]);

  // Selecionar cliente
  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCustomerSearchTerm("");
    clearSearch();
  };

  // Criar novo cliente
  const handleCreateCustomer = () => {
    if (!newCustomer.firstName.trim() || !newCustomer.lastName.trim()) {
      toast({
        title: "Campos obrigatórios",
        description: "Nome e sobrenome são obrigatórios.",
        variant: "destructive"
      });
      return;
    }

    customerMutations.createCustomer(newCustomer, {
      onSuccess: (response) => {
        if (response?.data) {
          setSelectedCustomer(response.data);
          setCustomerSearchTerm("");
          setNewCustomer({ firstName: "", lastName: "", email: "", phone: "" });
          setIsCustomerDialogOpen(false);
        }
      }
    });
  };

  // Remover do carrinho
  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  // Limpar carrinho
  const clearCart = () => {
    setCart([]);
    setDiscount(0);
    setCashReceived(0);
    setCustomerName("");
  };

  // Função para logout
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Funções para persistir estado no localStorage
  const updateCashRegisterStatus = (status: 'open' | 'closed') => {
    setCashRegisterStatus(status);
    localStorage.setItem('cashRegisterStatus', status);
  };

  const updateOpeningBalance = (balance: number) => {
    setOpeningBalance(balance);
    localStorage.setItem('openingBalance', balance.toString());
  };

  // Verificar se é um novo dia e resetar o estado se necessário
  React.useEffect(() => {
    const lastDate = localStorage.getItem('lastCashDate');
    const today = new Date().toISOString().split('T')[0];

    if (lastDate !== today) {
      // Novo dia - resetar estado do caixa
      updateCashRegisterStatus('closed');
      updateOpeningBalance(0);
      localStorage.setItem('lastCashDate', today);
    }
  }, []);

  // Filtrar transações e vendas do dia atual
  const today = new Date().toISOString().split('T')[0];
  const todayTransactions = transactions.filter(transaction =>
    new Date(transaction.date).toISOString().split('T')[0] === today
  );

  // Calcular vendas em dinheiro do dia
  const todaySales = sales.filter(sale =>
    new Date(sale.createdAt).toISOString().split('T')[0] === today &&
    sale.status === 'completed'
  );

  const cashSales = todaySales
    .filter(sale => sale.paymentMethod === 'cash')
    .reduce((sum, sale) => sum + sale.total, 0);

  // Calcular entradas e saídas do dia
  const todayIncome = todayTransactions
    .filter(t => t.type === 'income' && t.category !== 'Caixa') // Excluir abertura de caixa
    .reduce((sum, t) => sum + t.amount, 0);

  const todayExpenses = todayTransactions
    .filter(t => t.type === 'expense') // Inclui sangrias e saídas
    .reduce((sum, t) => sum + t.amount, 0);

  // Calcular sangrias e saídas para o cálculo do caixa
  const sangrias = todayTransactions.filter(t => t.type === 'expense' && t.category === 'Sangria');
  const saidas = todayTransactions.filter(t => t.type === 'expense' && t.category === 'Saída');

  // Cálculo correto do saldo esperado: Abertura + Vendas em Dinheiro + Outras Entradas - Saídas/Sangrias
  const expectedCash = openingBalance + cashSales + todayIncome - todayExpenses;

  // Funções para operações de caixa
  const handleOpenCashRegister = async () => {
    if (!openingAmount || parseFloat(openingAmount) < 0) return;

    try {
      const amount = parseFloat(openingAmount);
      updateOpeningBalance(amount);
      updateCashRegisterStatus('open');

      // Criar transação de abertura
      await createTransaction({
        type: 'income',
        amount: amount,
        description: 'Abertura de caixa',
        category: 'Caixa',
        date: new Date().toISOString()
      });

      // Invalidar cache e forçar atualização imediata
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      await refetch();

      setIsOpeningModalOpen(false);
      setOpeningAmount("");

      toast({
        title: "Caixa Aberto",
        description: `Caixa aberto com valor inicial de R$ ${amount.toFixed(2)}`,
      });
    } catch (error) {
      console.error("Erro ao abrir caixa:", error);
      toast({
        title: "Erro",
        description: "Erro ao abrir caixa. Tente novamente.",
        variant: "destructive"
      });
    }
  };

  const handleCloseCashRegister = async () => {
    if (!closingAmount || parseFloat(closingAmount) < 0) return;

    try {
      const amount = parseFloat(closingAmount);
      updateCashRegisterStatus('closed');
      // Reset do saldo para o próximo dia
      updateOpeningBalance(0);

      // Calcular diferença
      const difference = amount - expectedCash;
      if (difference !== 0) {
        await createTransaction({
          type: difference > 0 ? 'income' : 'expense',
          amount: Math.abs(difference),
          description: `Fechamento de caixa - ${difference > 0 ? 'Sobra' : 'Falta'}`,
          category: 'Caixa',
          date: new Date().toISOString()
        });
      }

      setIsClosingModalOpen(false);
      setClosingAmount("");

      toast({
        title: "Caixa Fechado",
        description: `Caixa fechado. ${difference === 0 ? 'Valores conferem' : difference > 0 ? `Sobra: R$ ${difference.toFixed(2)}` : `Falta: R$ ${Math.abs(difference).toFixed(2)}`}`,
      });
    } catch (error) {
      console.error("Erro ao fechar caixa:", error);
      toast({
        title: "Erro",
        description: "Erro ao fechar caixa. Tente novamente.",
        variant: "destructive"
      });
    }
  };

  const handleWithdrawal = async () => {
    if (!withdrawalAmount || !withdrawalReason || parseFloat(withdrawalAmount) <= 0) return;

    try {
      const amount = parseFloat(withdrawalAmount);

      const transactionData = {
        type: 'expense' as const,
        amount: amount,
        description: `Saída de caixa: ${withdrawalReason}`,
        category: 'Saída',
        date: new Date().toISOString()
      };

      console.log('🔧 Debug - Creating withdrawal transaction:', transactionData);

      await createTransaction(transactionData);

      // Invalidar cache e forçar atualização imediata
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      await refetch();

      setIsWithdrawalModalOpen(false);
      setWithdrawalAmount("");
      setWithdrawalReason("");

      toast({
        title: "Saída Registrada",
        description: `Saída de R$ ${amount.toFixed(2)} registrada com sucesso`,
      });
    } catch (error) {
      console.error("Erro ao registrar saída:", error);
      toast({
        title: "Erro",
        description: "Erro ao registrar saída. Tente novamente.",
        variant: "destructive"
      });
    }
  };

  const handleBleeding = async () => {
    if (!bleedingAmount || !bleedingReason || parseFloat(bleedingAmount) <= 0) return;

    try {
      const amount = parseFloat(bleedingAmount);

      const transactionData = {
        type: 'expense' as const,
        amount: amount,
        description: `Sangria: ${bleedingReason}`,
        category: 'Sangria',
        date: new Date().toISOString()
      };

      console.log('🔧 Debug - Creating bleeding transaction:', transactionData);

      await createTransaction(transactionData);

      // Invalidar cache e forçar atualização imediata
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      await refetch();

      setIsBleedingModalOpen(false);
      setBleedingAmount("");
      setBleedingReason("");

      toast({
        title: "Sangria Registrada",
        description: `Sangria de R$ ${amount.toFixed(2)} registrada com sucesso`,
      });
    } catch (error) {
      console.error("Erro ao registrar sangria:", error);
      toast({
        title: "Erro",
        description: "Erro ao registrar sangria. Tente novamente.",
        variant: "destructive"
      });
    }
  };

  // Finalizar venda
  const handleCheckout = async () => {
    if (cashRegisterStatus === 'closed') {
      toast({
        title: "Caixa Fechado",
        description: "Abra o caixa para realizar vendas.",
        variant: "destructive"
      });
      return;
    }

    if (cart.length === 0) {
      toast({
        title: "Carrinho vazio",
        description: "Adicione produtos ao carrinho antes de finalizar a venda.",
        variant: "destructive"
      });
      return;
    }

    if (selectedPaymentMethod === 'cash' && cashReceived < total) {
      toast({
        title: "Valor insuficiente",
        description: "O valor recebido deve ser maior ou igual ao total da venda.",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      const saleData: CreateSaleRequest = {
        customerId: selectedCustomer?.id,
        customerName: selectedCustomer 
          ? `${selectedCustomer.firstName} ${selectedCustomer.lastName}`
          : customerName || "Cliente Avulso",
        customerEmail: selectedCustomer?.email,
        customerPhone: selectedCustomer?.phone,
        items: cart.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          price: item.total,
          unitPrice: item.unitPrice
        })),
        paymentMethod: selectedPaymentMethod,
        status: 'completed',
        total: total,
        notes: discount > 0 
          ? `Desconto aplicado: ${discount}%${isCustomerStore(selectedCustomer) ? ' | Venda para loja (preço de custo)' : ''}`
          : isCustomerStore(selectedCustomer) ? 'Venda para loja (preço de custo)' : undefined
      };

      const sale = await createSale(saleData);

      // Criar transação automática no cashflow
      try {
        const transactionData: CreateTransactionRequest = {
          type: 'income',
          category: 'Vendas',
          description: `Venda ${sale.data?.id || 'N/A'} - ${customerName || 'Cliente Avulso'}`,
          amount: total,
          date: new Date().toISOString().split('T')[0],
          notes: `Método: ${selectedPaymentMethod}${discount > 0 ? ` | Desconto: ${discount}%` : ''}`
        };

        await createTransaction(transactionData);
      } catch (transactionError) {
        console.warn('Erro ao criar transação no cashflow:', transactionError);
        // Não bloquear a venda por erro no cashflow
      }

      toast({
        title: "Venda finalizada!",
        description: `Venda de R$ ${total.toFixed(2)} realizada com sucesso.`,
      });

      clearCart();
    } catch (error) {
      toast({
        title: "Erro ao finalizar venda",
        description: "Ocorreu um erro ao processar a venda. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50" data-testid="cash-register">
      {/* Header */}
      <div className="bg-green-600 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Caixa Registradora</h1>
          <Badge variant="secondary" className={`${cashRegisterStatus === 'open' ? 'bg-green-500' : 'bg-red-500'} text-white`}>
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

        <div className="flex items-center gap-3">
          {/* Informações do usuário */}
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4" />
            <span>{user?.name}</span>
          </div>

          {/* Operações de Caixa */}
          {cashRegisterStatus === 'closed' ? (
            <Button
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white border-0 shadow-md"
              onClick={() => setIsOpeningModalOpen(true)}
            >
              <LogIn className="w-4 h-4 mr-1" />
              Abrir Caixa
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                className="bg-orange-600 hover:bg-orange-700 text-white border-0 shadow-md"
                onClick={() => setIsWithdrawalModalOpen(true)}
              >
                <Minus className="w-4 h-4 mr-1" />
                Saída
              </Button>
              <Button
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 text-white border-0 shadow-md"
                onClick={() => setIsBleedingModalOpen(true)}
              >
                <ArrowDown className="w-4 h-4 mr-1" />
                Sangria
              </Button>
              <Button
                size="sm"
                className="bg-red-600 hover:bg-red-700 text-white border-0 shadow-md"
                onClick={() => setIsClosingModalOpen(true)}
              >
                <LogOut className="w-4 h-4 mr-1" />
                Fechar Caixa
              </Button>
            </div>
          )}

          {/* Botão de Logout */}
          <Button
            size="sm"
            className="bg-gray-700 hover:bg-gray-800 text-white border-0 shadow-md"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-1" />
            Sair
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Painel de Produtos (Esquerda) */}
        <div className="w-1/2 bg-white border-r border-gray-200 flex flex-col">
          {/* Busca de Produtos */}
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar por nome, SKU ou código de barras..."
                className="pl-10 pr-4 py-3 text-lg"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
                data-testid="product-search"
              />
            </div>
            <div className="flex gap-2 mt-3">
              <Button variant="outline" size="sm" className="flex-1">
                <Scan className="w-4 h-4 mr-1" />
                Código de Barras
              </Button>
              <Button variant="outline" size="sm" className="flex-1">
                <Star className="w-4 h-4 mr-1" />
                Favoritos
              </Button>
            </div>
          </div>

          {/* Lista de Produtos */}
          <div className="flex-1 overflow-y-auto p-4">
            {productsLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="text-gray-500">Carregando produtos...</div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex items-center justify-center h-32">
                <div className="text-center text-gray-500">
                  <Search className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">
                    {searchTerm
                      ? `Nenhum produto encontrado para "${searchTerm}"`
                      : "Nenhum produto disponível"
                    }
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {filteredProducts.map((product) => {
                  const isAvailable = product.isActive && product.price && product.price > 0;
                  return (
                    <Card
                      key={product.id}
                      className={`cursor-pointer transition-all duration-200 border-2 product-card ${isAvailable
                        ? 'hover:shadow-lg hover:border-green-500 hover:scale-105 bg-white hover:bg-green-50'
                        : 'opacity-50 cursor-not-allowed border-gray-300 bg-gray-50'
                        }`}
                      onClick={() => isAvailable && addToCart(product)}
                      data-testid={`product-${product.id}`}
                    >
                      <CardContent className="p-3">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {product.name}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          SKU: {product.sku || 'N/A'}
                        </div>
                        <div className={`text-lg font-bold mt-2 ${isAvailable ? 'text-green-600' : 'text-gray-400'
                          }`}>
                          R$ {safeToFixed(product.price || 0, 2)}
                        </div>
                        {product.stock !== undefined && (
                          <div className="text-xs text-gray-400 mt-1">
                            Estoque: {product.stock}
                          </div>
                        )}
                        {!isAvailable && (
                          <div className="text-xs text-red-500 mt-1 font-medium">
                            {!product.isActive ? 'Inativo' : 'Sem preço'}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Painel do Carrinho (Direita) */}
        <div className="w-1/2 bg-white flex flex-col" data-testid="cart">
          {/* Header do Carrinho */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Carrinho de Compras</h2>
              <Button
                size="sm"
                className="bg-red-500 hover:bg-red-600 text-white border-0 shadow-md disabled:bg-gray-300 disabled:text-gray-500"
                onClick={clearCart}
                disabled={cart.length === 0}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Limpar
              </Button>
            </div>
          </div>

          {/* Lista de Itens */}
          <div className="flex-1 overflow-y-auto p-4">
            {cart.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-gray-500">
                <div className="text-center">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>Nenhum produto no carrinho</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <Card key={item.product.id} className="border border-gray-200">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-sm">{item.product.name}</div>
                          <div className="text-xs text-gray-500">
                            R$ {safeToFixed(item.unitPrice, 2)} cada
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            className="bg-red-500 hover:bg-red-600 text-white border-0 h-8 w-8 p-0"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="w-8 text-center font-medium bg-gray-100 px-2 py-1 rounded">{item.quantity}</span>
                          <Button
                            size="sm"
                            className="bg-green-500 hover:bg-green-600 text-white border-0 h-8 w-8 p-0"
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                          <div className="ml-4 text-right">
                            <div className="font-bold text-green-600">
                              R$ {safeToFixed(item.total, 2)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Resumo e Controles */}
          <div className="border-t border-gray-200 p-4 space-y-4">
            {/* Cliente */}
            <div>
              <label className="text-sm font-medium text-gray-700">Cliente</label>
              <div className="mt-1 space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                    placeholder="Buscar cliente..."
                    value={customerSearchTerm}
                    onChange={(e) => setCustomerSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {customerSearchTerm && searchResults.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {searchResults.map((customer) => (
                      <div
                        key={customer.id}
                        className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                        onClick={() => handleSelectCustomer(customer)}
                      >
                        <div className="font-medium text-sm">
                          {customer.firstName} {customer.lastName}
                        </div>
                        {customer.email && (
                          <div className="text-xs text-gray-500">{customer.email}</div>
                        )}
                        {customer.phone && (
                          <div className="text-xs text-gray-500">{customer.phone}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {selectedCustomer && (
                  <div className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded-md">
                    <div>
                      <div className="font-medium text-sm text-green-800">
                        {selectedCustomer.firstName} {selectedCustomer.lastName}
                        {isCustomerStore(selectedCustomer) && (
                          <Badge className="ml-2 bg-blue-500">Loja</Badge>
                        )}
                      </div>
                      {selectedCustomer.email && (
                        <div className="text-xs text-green-600">{selectedCustomer.email}</div>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setSelectedCustomer(null);
                        setCustomerName("");
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
                <Dialog open={isCustomerDialogOpen} onOpenChange={setIsCustomerDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="w-full">
                      <Plus className="w-4 h-4 mr-1" />
                      Criar Novo Cliente
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Criar Novo Cliente</DialogTitle>
                      <DialogDescription>
                        Preencha os dados do novo cliente
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="firstName">Nome *</Label>
                        <Input
                          id="firstName"
                          value={newCustomer.firstName}
                          onChange={(e) => setNewCustomer({ ...newCustomer, firstName: e.target.value })}
                          placeholder="Nome"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Sobrenome *</Label>
                        <Input
                          id="lastName"
                          value={newCustomer.lastName}
                          onChange={(e) => setNewCustomer({ ...newCustomer, lastName: e.target.value })}
                          placeholder="Sobrenome"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={newCustomer.email}
                          onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                          placeholder="email@exemplo.com"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Telefone</Label>
                        <Input
                          id="phone"
                          value={newCustomer.phone}
                          onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                          placeholder="(11) 99999-9999"
                        />
                      </div>
                      <Button
                        onClick={handleCreateCustomer}
                        disabled={customerMutations.isCreating}
                        className="w-full"
                      >
                        {customerMutations.isCreating ? "Criando..." : "Criar Cliente"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Desconto */}
            <div>
              <label className="text-sm font-medium text-gray-700">Desconto (%)</label>
              <div className="flex gap-2 mt-1">
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  className="flex-1"
                />
                <Button variant="outline" size="sm">
                  <Percent className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Totais */}
            <div className="bg-gray-50 p-3 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>R$ {safeToFixed(subtotal, 2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-red-600">
                  <span>Desconto ({discount}%):</span>
                  <span>- R$ {discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span className="text-green-600">R$ {total.toFixed(2)}</span>
              </div>
            </div>

            {/* Forma de Pagamento */}
            <div>
              <label className="text-sm font-medium text-gray-700">Forma de Pagamento</label>
              <Select value={selectedPaymentMethod} onValueChange={(value: any) => setSelectedPaymentMethod(value)}>
                <SelectTrigger className="mt-1" data-testid="payment-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Dinheiro
                    </div>
                  </SelectItem>
                  <SelectItem value="credit_card">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      Cartão de Crédito
                    </div>
                  </SelectItem>
                  <SelectItem value="debit_card">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      Cartão de Débito
                    </div>
                  </SelectItem>
                  <SelectItem value="pix">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4" />
                      PIX
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Valor Recebido (apenas para dinheiro) */}
            {selectedPaymentMethod === 'cash' && (
              <div>
                <label className="text-sm font-medium text-gray-700">Valor Recebido</label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(Number(e.target.value))}
                  className="mt-1"
                />
                {cashReceived > 0 && change > 0 && (
                  <div className="text-sm text-green-600 mt-1">
                    Troco: R$ {change.toFixed(2)}
                  </div>
                )}
              </div>
            )}

            {/* Botão Finalizar */}
            <Button
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:bg-gray-400 disabled:text-gray-200 disabled:shadow-none"
              onClick={handleCheckout}
              disabled={cart.length === 0 || isProcessing || isCreating || cashRegisterStatus === 'closed'}
            >
              {isProcessing || isCreating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processando...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  Finalizar Venda - R$ {total.toFixed(2)}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Modais para Operações de Caixa */}

      {/* Modal de Abertura de Caixa */}
      {isOpeningModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LogIn className="h-5 w-5 text-green-600" />
                Abertura de Caixa
              </CardTitle>
              <CardDescription>
                Informe o valor inicial em dinheiro para abertura do caixa
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Valor Inicial (R$)</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={openingAmount}
                  onChange={(e) => setOpeningAmount(e.target.value)}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsOpeningModalOpen(false);
                    setOpeningAmount("");
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={handleOpenCashRegister}
                  disabled={!openingAmount || parseFloat(openingAmount) < 0}
                >
                  Abrir Caixa
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal de Fechamento de Caixa */}
      {isClosingModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LogOut className="h-5 w-5 text-red-600" />
                Fechamento de Caixa
              </CardTitle>
              <CardDescription>
                Informe o valor real contado no caixa para fechamento
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Detalhamento do cálculo:</p>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>Abertura do caixa:</span>
                    <span>+ R$ {openingBalance.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Vendas em dinheiro:</span>
                    <span>+ R$ {cashSales.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Outras entradas:</span>
                    <span>+ R$ {todayIncome.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Saídas/Sangrias:</span>
                    <span>- R$ {todayExpenses.toFixed(2)}</span>
                  </div>
                  <div className="border-t pt-1 mt-2">
                    <div className="flex justify-between font-semibold">
                      <span>Valor esperado:</span>
                      <span>R$ {expectedCash.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Valor Contado (R$)</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={closingAmount}
                  onChange={(e) => setClosingAmount(e.target.value)}
                />
              </div>
              {closingAmount && parseFloat(closingAmount) !== expectedCash && (
                <div className={`p-3 rounded-lg ${parseFloat(closingAmount) > expectedCash ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                  <p className={`text-sm font-medium ${parseFloat(closingAmount) > expectedCash ? 'text-green-800' : 'text-red-800'}`}>
                    {parseFloat(closingAmount) > expectedCash ? 'Sobra' : 'Falta'}: R$ {Math.abs(parseFloat(closingAmount) - expectedCash).toFixed(2)}
                  </p>
                </div>
              )}
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsClosingModalOpen(false);
                    setClosingAmount("");
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  className="bg-red-600 hover:bg-red-700"
                  onClick={handleCloseCashRegister}
                  disabled={!closingAmount || parseFloat(closingAmount) < 0}
                >
                  Fechar Caixa
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal de Saída de Caixa */}
      {isWithdrawalModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Minus className="h-5 w-5 text-orange-600" />
                Saída de Caixa
              </CardTitle>
              <CardDescription>
                Registre uma saída de dinheiro do caixa
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Valor (R$)</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0,00"
                  value={withdrawalAmount}
                  onChange={(e) => setWithdrawalAmount(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Motivo da Saída</label>
                <Input
                  placeholder="Ex: Pagamento fornecedor, Despesas..."
                  value={withdrawalReason}
                  onChange={(e) => setWithdrawalReason(e.target.value)}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsWithdrawalModalOpen(false);
                    setWithdrawalAmount("");
                    setWithdrawalReason("");
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  className="bg-orange-600 hover:bg-orange-700"
                  onClick={handleWithdrawal}
                  disabled={!withdrawalAmount || !withdrawalReason || parseFloat(withdrawalAmount) <= 0}
                >
                  Registrar Saída
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal de Sangria */}
      {isBleedingModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowDown className="h-5 w-5 text-purple-600" />
                Sangria de Caixa
              </CardTitle>
              <CardDescription>
                Retire parte do dinheiro do caixa para segurança
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Valor (R$)</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0,00"
                  value={bleedingAmount}
                  onChange={(e) => setBleedingAmount(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Motivo da Sangria</label>
                <Input
                  placeholder="Ex: Excesso de dinheiro, Segurança..."
                  value={bleedingReason}
                  onChange={(e) => setBleedingReason(e.target.value)}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsBleedingModalOpen(false);
                    setBleedingAmount("");
                    setBleedingReason("");
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  className="bg-purple-600 hover:bg-purple-700"
                  onClick={handleBleeding}
                  disabled={!bleedingAmount || !bleedingReason || parseFloat(bleedingAmount) <= 0}
                >
                  Registrar Sangria
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
