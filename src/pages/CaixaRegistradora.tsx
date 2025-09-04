import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  Star
} from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import { useSales } from "@/hooks/use-sales";
import { useCashFlow } from "@/hooks/use-cashflow";
import { Product } from "@/services/products.service";
import { CreateSaleRequest } from "@/services/sales.service";
import { CreateTransactionRequest } from "@/services/cashflow.service";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  total: number;
}

export default function CaixaRegistradora() {
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'cash' | 'credit_card' | 'debit_card' | 'pix'>('cash');
  const [discount, setDiscount] = useState(0);
  const [cashReceived, setCashReceived] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const { products, isLoading: productsLoading } = useProducts();
  const { createSale, isCreating } = useSales();
  const { createTransaction } = useCashFlow();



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

  // Adicionar produto ao carrinho
  const addToCart = (product: Product) => {
    // Verificar se o produto está ativo e tem preço de venda
    if (!product.isActive) {
      toast({
        title: "Produto indisponível",
        description: "Este produto está inativo e não pode ser vendido.",
        variant: "destructive"
      });
      return;
    }

    if (!product.price || product.price <= 0) {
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
        unitPrice: product.price,
        total: product.price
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
        return {
          ...item,
          quantity,
          total: item.unitPrice * quantity
        };
      }
      return item;
    }));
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

  // Finalizar venda
  const handleCheckout = async () => {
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
        customerName: customerName || "Cliente Avulso",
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
        notes: discount > 0 ? `Desconto aplicado: ${discount}%` : undefined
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
          <Badge variant="secondary" className="bg-green-500 text-white">
            <Check className="w-3 h-3 mr-1" />
            Caixa Aberto
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="text-white border-white hover:bg-white hover:text-green-600">
            <Receipt className="w-4 h-4 mr-1" />
            Relatórios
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
                      className={`cursor-pointer transition-shadow border-2 product-card ${isAvailable
                        ? 'hover:shadow-md hover:border-green-500'
                        : 'opacity-50 cursor-not-allowed border-gray-300'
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
                          R$ {(product.price || 0).toFixed(2)}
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
                variant="outline"
                size="sm"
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
                            R$ {item.unitPrice.toFixed(2)} cada
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                          <div className="ml-4 text-right">
                            <div className="font-bold text-green-600">
                              R$ {item.total.toFixed(2)}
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
              <Input
                placeholder="Nome do cliente (opcional)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="mt-1"
              />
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
                <span>R$ {subtotal.toFixed(2)}</span>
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
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold"
              onClick={handleCheckout}
              disabled={cart.length === 0 || isProcessing || isCreating}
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
    </div>
  );
}
