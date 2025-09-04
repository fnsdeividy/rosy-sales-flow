import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { Switch } from '@/components/ui/switch';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Product, CreateProductData, UpdateProductData } from '@/services/products.service';
import { useStores } from '@/hooks/use-stores';
import { ConfirmationModal } from '@/components/ui/confirmation-modal';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateProductData | UpdateProductData) => Promise<void>;
  product?: Product | null;
  isLoading?: boolean;
}

export function ProductModal({ isOpen, onClose, onSave, product, isLoading = false }: ProductModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sku: '',
    barcode: '',
    price: '',
    costPrice: '',
    category: '',
    brand: '',
    weight: '',
    dimensions: '',
    storeId: '',
    isActive: true,
  });

  const [isValidationModalOpen, setIsValidationModalOpen] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');

  const { stores } = useStores();

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description || '',
        sku: product.sku || '',
        barcode: product.barcode || '',
        price: product.price.toString(),
        costPrice: product.costPrice?.toString() || '',
        category: product.category || '',
        brand: product.brand || '',
        weight: product.weight?.toString() || '',
        dimensions: product.dimensions || '',
        storeId: product.storeId,
        isActive: product.isActive,
      });
    } else {
      setFormData({
        name: '',
        description: '',
        sku: '',
        barcode: '',
        price: '',
        costPrice: '',
        category: '',
        brand: '',
        weight: '',
        dimensions: '',
        storeId: '',
        isActive: true,
      });
    }
  }, [product, isOpen]);

  const validateForm = () => {
    const missingFields = [];

    if (!formData.name.trim()) {
      missingFields.push('Nome');
    }

    if (!formData.price.trim()) {
      missingFields.push('Preço');
    }

    if (!formData.storeId.trim()) {
      missingFields.push('Loja');
    }

    if (missingFields.length > 0) {
      setValidationMessage(`Preencha os campos obrigatórios: ${missingFields.join(', ')}`);
      setIsValidationModalOpen(true);
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    const productData = {
      name: formData.name,
      description: formData.description || undefined,
      sku: formData.sku || undefined,
      barcode: formData.barcode || undefined,
      price: parseFloat(formData.price),
      costPrice: formData.costPrice ? parseFloat(formData.costPrice) : undefined,
      category: formData.category || undefined,
      brand: formData.brand || undefined,
      weight: formData.weight ? parseFloat(formData.weight) : undefined,
      dimensions: formData.dimensions || undefined,
      // stock: removido - será gerenciado separadamente via API de stock
      storeId: formData.storeId,
      ...(product ? { isActive: formData.isActive } : {}),
    };

    // Salvar o produto
    await onSave(productData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {product ? 'Editar Produto' : 'Novo Produto'}
          </DialogTitle>
          <DialogDescription>
            {product ? 'Atualize os dados do produto' : 'Preencha os dados para criar um novo produto'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          {/* Informações Básicas */}
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium">
                    Nome do Produto <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Nome do produto"
                    className={`${!formData.name.trim() ? 'border-red-300 focus:border-red-500' : 'border-gray-300'}`}
                    required
                  />
                  {!formData.name.trim() && (
                    <p className="text-red-500 text-xs mt-1">Nome é obrigatório</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="category">Categoria</Label>
                  <Input
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Categoria do produto"
                  />
                </div>
                <div>
                  <Label htmlFor="brand">Marca</Label>
                  <Input
                    id="brand"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="Marca do produto"
                  />
                </div>
                <div>
                  <Label htmlFor="storeId" className="text-sm font-medium">
                    Loja <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.storeId}
                    onValueChange={(value) => setFormData({ ...formData, storeId: value })}
                  >
                    <SelectTrigger className={`${!formData.storeId.trim() ? 'border-red-300 focus:border-red-500' : 'border-gray-300'}`}>
                      <SelectValue placeholder="Selecione uma loja" />
                    </SelectTrigger>
                    <SelectContent>
                      {stores.filter(store => store.id && store.id.trim() !== '').map((store) => (
                        <SelectItem key={store.id} value={store.id}>
                          {store.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {!formData.storeId.trim() && (
                    <p className="text-red-500 text-xs mt-1">Loja é obrigatória</p>
                  )}
                </div>
              </div>
              <div>
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descrição detalhada do produto..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Códigos e Identificação */}
          <Card>
            <CardHeader>
              <CardTitle>Códigos e Identificação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="Código SKU"
                  />
                </div>
                <div>
                  <Label htmlFor="barcode">Código de Barras</Label>
                  <Input
                    id="barcode"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    placeholder="Código de barras"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preços */}
          <Card>
            <CardHeader>
              <CardTitle>Preços</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price" className="text-sm font-medium">
                    Preço de Venda <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="0.00"
                    className={`${!formData.price.trim() ? 'border-red-300 focus:border-red-500' : 'border-gray-300'}`}
                    required
                  />
                  {!formData.price.trim() && (
                    <p className="text-red-500 text-xs mt-1">Preço é obrigatório</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="costPrice">Preço de Custo</Label>
                  <Input
                    id="costPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.costPrice}
                    onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dimensões e Peso */}
          <Card>
            <CardHeader>
              <CardTitle>Dimensões e Peso</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight">Peso (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.001"
                    min="0"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    placeholder="0.000"
                  />
                </div>
                <div>
                  <Label htmlFor="dimensions">Dimensões</Label>
                  <Input
                    id="dimensions"
                    value={formData.dimensions}
                    onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                    placeholder="L x A x P (ex: 10x20x30)"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status (apenas para edição) */}
          {product && (
            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                  <Label htmlFor="isActive">Produto ativo</Label>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {product ? 'Atualizar' : 'Criar'} Produto
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Modal de Validação */}
      <ConfirmationModal
        isOpen={isValidationModalOpen}
        onClose={() => setIsValidationModalOpen(false)}
        onConfirm={() => setIsValidationModalOpen(false)}
        title="Campos Obrigatórios"
        description={validationMessage}
        confirmText="Entendi"
        cancelText=""
        variant="default"
        isLoading={false}
      />
    </Dialog>
  );
}
