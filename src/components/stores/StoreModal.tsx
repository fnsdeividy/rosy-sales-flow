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
import { Switch } from "@/components/ui/switch";
import { Store, CreateStoreRequest, UpdateStoreRequest } from "@/services/stores.service";
import { Loader2 } from "lucide-react";

interface StoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateStoreRequest | UpdateStoreRequest) => void;
  store?: Store | null;
  isLoading?: boolean;
}

export function StoreModal({ isOpen, onClose, onSave, store, isLoading }: StoreModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
    email: '',
    type: 'branch' as 'main' | 'branch' | 'kiosk',
    isActive: true,
  });

  useEffect(() => {
    if (store) {
      setFormData({
        name: store.name,
        address: store.address || '',
        city: store.city || '',
        state: store.state || '',
        zipCode: '',
        phone: store.phone || '',
        email: store.email || '',
        type: 'branch',
        isActive: store.isActive,
      });
    } else {
      setFormData({
        name: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        phone: '',
        email: '',
        type: 'branch',
        isActive: true,
      });
    }
  }, [store, isOpen]);

  const handleSave = () => {
    if (!formData.name || !formData.address || !formData.city || !formData.state || !formData.phone) {
      return;
    }

    const storeData = {
      name: formData.name,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      zipCode: formData.zipCode,
      phone: formData.phone,
      email: formData.email || undefined,
      type: formData.type,
      ...(store && { isActive: formData.isActive }),
    };

    onSave(storeData);
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'main':
        return 'Matriz';
      case 'branch':
        return 'Filial';
      case 'kiosk':
        return 'Quiosque';
      default:
        return type;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px]" data-testid="store-modal">
        <DialogHeader>
          <DialogTitle data-testid="store-modal-title">
            {store ? 'Editar Loja' : 'Nova Loja'}
          </DialogTitle>
          <DialogDescription>
            {store
              ? 'Atualize as informações da loja abaixo.'
              : 'Preencha as informações para criar uma nova loja.'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* Informações Básicas */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Informações Básicas</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Loja *</Label>
                <Input
                  id="name"
                  data-testid="store-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nome da loja"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Tipo</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: 'main' | 'branch' | 'kiosk') =>
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="main">Matriz</SelectItem>
                    <SelectItem value="branch">Filial</SelectItem>
                    <SelectItem value="kiosk">Quiosque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Endereço */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Endereço</h3>

            <div className="space-y-2">
              <Label htmlFor="address">Endereço *</Label>
              <Input
                id="address"
                data-testid="store-address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Rua, número, bairro"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">Cidade *</Label>
                <Input
                  id="city"
                  data-testid="store-city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Cidade"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">Estado *</Label>
                <Input
                  id="state"
                  data-testid="store-state"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="Estado"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="zipCode">CEP</Label>
                <Input
                  id="zipCode"
                  data-testid="store-zip"
                  value={formData.zipCode}
                  onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                  placeholder="00000-000"
                />
              </div>
            </div>
          </div>

          {/* Contato */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Contato</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone *</Label>
                <Input
                  id="phone"
                  data-testid="store-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="(11) 99999-9999"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  data-testid="store-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="loja@exemplo.com"
                />
              </div>
            </div>
          </div>

          {/* Status */}
          {store && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Status</h3>

              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label htmlFor="isActive">Loja ativa</Label>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="store-cancel">
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isLoading} data-testid="store-save">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {store ? 'Atualizar' : 'Criar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
