import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StockItem, CreateStockData, UpdateStockData } from "@/services/stock.service";
import { useProducts } from "@/hooks/use-products";
import { useStores } from "@/hooks/use-stores";
import { ValidationModal } from "@/components/ui/validation-modal";

interface StockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateStockData | UpdateStockData) => Promise<void>;
  stock?: StockItem | null;
  isLoading?: boolean;
}

export function StockModal({ isOpen, onClose, onSave, stock, isLoading = false }: StockModalProps) {
  const [formData, setFormData] = useState<CreateStockData>({
    productId: "",
    storeId: "",
    quantity: 0,
    minStockLevel: 0,
    maxStockLevel: 0,
    location: "",
    status: "active",
  });

  const [validationModal, setValidationModal] = useState<{
    isOpen: boolean;
    message: string;
  }>({ isOpen: false, message: "" });

  const { products } = useProducts();
  const { stores } = useStores();

  useEffect(() => {
    if (stock) {
      setFormData({
        productId: stock.productId,
        storeId: stock.storeId,
        quantity: stock.quantity,
        minStockLevel: stock.minQuantity,
        maxStockLevel: stock.maxQuantity || 0,
        location: stock.location || "",
        status: stock.status || "active",
      });
    } else {
      setFormData({
        productId: "",
        storeId: "",
        quantity: 0,
        minStockLevel: 0,
        maxStockLevel: 0,
        location: "",
        status: "active",
      });
    }
  }, [stock, isOpen]);

  const handleSave = async () => {
    // Validações
    if (!formData.productId) {
      setValidationModal({
        isOpen: true,
        message: "Selecione um produto",
      });
      return;
    }

    if (!formData.storeId) {
      setValidationModal({
        isOpen: true,
        message: "Selecione uma loja",
      });
      return;
    }

    if (formData.quantity < 0) {
      setValidationModal({
        isOpen: true,
        message: "A quantidade não pode ser negativa",
      });
      return;
    }

    if (formData.minStockLevel < 0) {
      setValidationModal({
        isOpen: true,
        message: "A quantidade mínima não pode ser negativa",
      });
      return;
    }

    if (formData.maxStockLevel && formData.maxStockLevel < formData.minStockLevel) {
      setValidationModal({
        isOpen: true,
        message: "A quantidade máxima deve ser maior que a mínima",
      });
      return;
    }

    if (formData.quantity < formData.minStockLevel) {
      setValidationModal({
        isOpen: true,
        message: "A quantidade atual não pode ser menor que a mínima",
      });
      return;
    }

    if (formData.maxStockLevel && formData.quantity > formData.maxStockLevel) {
      setValidationModal({
        isOpen: true,
        message: "A quantidade atual não pode ser maior que a máxima",
      });
      return;
    }

    try {
      const stockData = stock
        ? { ...formData, id: stock.id } as UpdateStockData
        : {
          productId: formData.productId,
          storeId: formData.storeId,
          quantity: formData.quantity,
          minStockLevel: formData.minStockLevel,
          maxStockLevel: formData.maxStockLevel,
          location: formData.location,
        } as CreateStockData;

      await onSave(stockData);
      onClose();
    } catch (error) {
      console.error("Erro ao salvar estoque:", error);
    }
  };

  const closeValidationModal = () => {
    setValidationModal({ isOpen: false, message: "" });
  };

  const selectedProduct = products.find(p => p.id === formData.productId);
  const selectedStore = stores.find(s => s.id === formData.storeId);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {stock ? "Editar Item de Estoque" : "Adicionar Item ao Estoque"}
            </DialogTitle>
            <DialogDescription>
              {stock
                ? "Atualize as informações do item de estoque"
                : "Adicione um novo item ao estoque"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="productId" className="text-sm font-medium">
                  Produto <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.productId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, productId: value })
                  }
                >
                  <SelectTrigger className={`${!formData.productId.trim() ? 'border-red-300 focus:border-red-500' : 'border-gray-300'}`}>
                    <SelectValue placeholder="Selecione um produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.filter(product => product.id && product.id.trim() !== '').map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} - R$ {product.price.toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!formData.productId.trim() && (
                  <p className="text-red-500 text-xs mt-1">Produto é obrigatório</p>
                )}
                {selectedProduct && (
                  <p className="text-sm text-muted-foreground">
                    Categoria: {selectedProduct.category || "N/A"}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="storeId">Loja *</Label>
                <Select
                  value={formData.storeId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, storeId: value })
                  }
                >
                  <SelectTrigger>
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
                {selectedStore && (
                  <p className="text-sm text-muted-foreground">
                    {selectedStore.address}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantidade Atual *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="0"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: Number(e.target.value) })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minStockLevel">Quantidade Mínima *</Label>
                <Input
                  id="minStockLevel"
                  type="number"
                  min="0"
                  value={formData.minStockLevel}
                  onChange={(e) =>
                    setFormData({ ...formData, minStockLevel: Number(e.target.value) })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxStockLevel">Quantidade Máxima</Label>
                <Input
                  id="maxStockLevel"
                  type="number"
                  min="0"
                  value={formData.maxStockLevel}
                  onChange={(e) =>
                    setFormData({ ...formData, maxStockLevel: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Localização</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  placeholder="Ex: Prateleira A1, Depósito 1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Ativo</SelectItem>
                    <SelectItem value="inactive">Inativo</SelectItem>
                    <SelectItem value="reserved">Reservado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={isLoading}>
              {isLoading ? "Salvando..." : stock ? "Atualizar" : "Adicionar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ValidationModal
        isOpen={validationModal.isOpen}
        onClose={closeValidationModal}
        message={validationModal.message}
      />
    </>
  );
}
