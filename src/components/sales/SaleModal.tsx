import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { safeToFixed } from '@/lib/number-utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Minus, Trash2, Loader2 } from 'lucide-react';
import { Sale, CreateSaleRequest, UpdateSaleRequest } from '@/services/sales.service';
import { useProducts } from '@/hooks/use-products';
import { ValidationModal } from '@/components/ui/validation-modal';

interface SaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateSaleRequest | UpdateSaleRequest) => Promise<void>;
  sale?: Sale | null;
  isLoading?: boolean;
}

interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export function SaleModal({ isOpen, onClose, onSave, sale, isLoading = false }: SaleModalProps) {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    paymentMethod: 'cash' as const,
    status: 'completed' as const,
    notes: '',
  });

  const [items, setItems] = useState<SaleItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [validationModal, setValidationModal] = useState<{
    isOpen: boolean;
    message: string;
  }>({ isOpen: false, message: '' });

  const { products } = useProducts();

  useEffect(() => {
    if (sale) {
      setFormData({
        customerName: sale.customerName,
        customerEmail: sale.customerEmail || '',
        customerPhone: sale.customerPhone || '',
        paymentMethod: sale.paymentMethod,
        status: sale.status,
        notes: sale.notes || '',
      });
      setItems(sale.items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: item.price,
      })));
    } else {
      setFormData({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        paymentMethod: 'cash',
        status: 'completed',
        notes: '',
      });
      setItems([]);
    }
  }, [sale, isOpen]);

  const addItem = () => {
    if (!selectedProduct || quantity <= 0) return;

    const product = products.find(p => p.id === selectedProduct);
    if (!product) return;

    const existingItemIndex = items.findIndex(item => item.productId === selectedProduct);

    if (existingItemIndex >= 0) {
      const newItems = [...items];
      newItems[existingItemIndex].quantity += quantity;
      setItems(newItems);
    } else {
      setItems([...items, {
        productId: product.id,
        productName: product.name,
        quantity,
        price: product.price,
      }]);
    }

    setSelectedProduct('');
    setQuantity(1);
  };

  const removeItem = (productId: string) => {
    setItems(items.filter(item => item.productId !== productId));
  };

  const updateItemQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(productId);
      return;
    }

    setItems(items.map(item =>
      item.productId === productId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleSave = async () => {
    if (!formData.customerName.trim()) {
      setValidationModal({
        isOpen: true,
        message: 'Por favor, preencha o nome do cliente.'
      });
      return;
    }

    if (items.length === 0) {
      setValidationModal({
        isOpen: true,
        message: 'Por favor, adicione pelo menos um item à venda.'
      });
      return;
    }

    const saleData = {
      ...formData,
      storeId: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', // Loja padrão
      totalAmount: calculateTotal(),
      items: items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.price,
        price: item.price, // Para compatibilidade
      })),
      total: calculateTotal(),
    };



    await onSave(saleData);
  };

  const closeValidationModal = () => {
    setValidationModal({ isOpen: false, message: '' });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {sale ? 'Editar Venda' : 'Nova Venda'}
          </DialogTitle>
          <DialogDescription>
            {sale ? 'Atualize os dados da venda' : 'Preencha os dados para criar uma nova venda'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          {/* Dados do Cliente */}
          <Card>
            <CardHeader>
              <CardTitle>Dados do Cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customerName">Nome do Cliente *</Label>
                  <Input
                    id="customerName"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    placeholder="Nome completo do cliente"
                  />
                </div>
                <div>
                  <Label htmlFor="customerEmail">Email</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={formData.customerEmail}
                    onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                    placeholder="email@exemplo.com"
                  />
                </div>
                <div>
                  <Label htmlFor="customerPhone">Telefone</Label>
                  <Input
                    id="customerPhone"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                    placeholder="(11) 99999-9999"
                  />
                </div>
                <div>
                  <Label htmlFor="paymentMethod">Método de Pagamento</Label>
                  <Select
                    value={formData.paymentMethod}
                    onValueChange={(value: any) => setFormData({ ...formData, paymentMethod: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Dinheiro</SelectItem>
                      <SelectItem value="credit_card">Cartão de Crédito</SelectItem>
                      <SelectItem value="debit_card">Cartão de Débito</SelectItem>
                      <SelectItem value="pix">PIX</SelectItem>
                      <SelectItem value="transfer">Transferência</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="status">Status da Venda</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="completed">Concluída</SelectItem>
                      <SelectItem value="pending">Pendente</SelectItem>
                      <SelectItem value="cancelled">Cancelada</SelectItem>
                      <SelectItem value="refunded">Reembolsada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Observações</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Observações adicionais..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Itens da Venda */}
          <Card>
            <CardHeader>
              <CardTitle>Itens da Venda</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Adicionar Item */}
              <div className="flex gap-2 p-4 border rounded-lg">
                <div className="flex-1">
                  <Label htmlFor="product">Produto</Label>
                  <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um produto" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.filter(product => product.id && product.id.trim() !== '').map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} - R$ {safeToFixed(product.price, 2)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-24">
                  <Label htmlFor="quantity">Quantidade</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={addItem} disabled={!selectedProduct}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Lista de Itens */}
              {items.length > 0 ? (
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">{item.productName}</div>
                        <div className="text-sm text-muted-foreground">
                          R$ {safeToFixed(item.price, 2)} cada
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateItemQuantity(item.productId, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateItemQuantity(item.productId, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                        <div className="w-20 text-right font-medium">
                          R$ {safeToFixed(item.price * item.quantity, 2)}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeItem(item.productId)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhum item adicionado
                </div>
              )}

              {/* Total */}
              {items.length > 0 && (
                <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                  <span className="text-lg font-medium">Total:</span>
                  <span className="text-2xl font-bold text-primary">
                    R$ {safeToFixed(calculateTotal(), 2)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isLoading || items.length === 0}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {sale ? 'Atualizar' : 'Criar'} Venda
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Modal de Validação */}
      <ValidationModal
        isOpen={validationModal.isOpen}
        onClose={closeValidationModal}
        message={validationModal.message}
      />
    </Dialog>
  );
}
