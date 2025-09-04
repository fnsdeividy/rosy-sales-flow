import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Store, Edit, Trash2, Loader2, MapPin } from "lucide-react";
import { useStores } from "@/hooks/use-stores";
import { Store as StoreType, CreateStoreRequest, UpdateStoreRequest } from "@/services/stores.service";
import { StoreModal } from "@/components/stores/StoreModal";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";

export default function Lojas() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreType | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [storeToDelete, setStoreToDelete] = useState<StoreType | null>(null);

  const {
    stores,
    isLoading,
    error,
    total,
    page,
    totalPages,
    createStore,
    updateStore,
    deleteStore,
    activateStore,
    deactivateStore,
    putStoreInMaintenance,
    nextPage,
    prevPage,
    goToPage,
    refresh,
    isCreating,
    isUpdating,
    isDeleting
  } = useStores();

  const getStatusBadge = (isActive: boolean) => {
    return isActive
      ? <Badge className="bg-success">Ativa</Badge>
      : <Badge variant="destructive">Inativa</Badge>;
  };

  const filteredStores = stores.filter((store) =>
    store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    store.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateStore = () => {
    setEditingStore(null);
    setIsModalOpen(true);
  };

  const handleEditStore = (store: StoreType) => {
    setEditingStore(store);
    setIsModalOpen(true);
  };

  const handleSaveStore = async (data: CreateStoreRequest | UpdateStoreRequest) => {
    try {
      if (editingStore) {
        await updateStore(editingStore.id, data as UpdateStoreRequest);
      } else {
        await createStore(data as CreateStoreRequest);
      }
      setIsModalOpen(false);
      setEditingStore(null);
    } catch (error) {
      console.error("Erro ao salvar loja:", error);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStore(null);
  };

  const handleDeleteStore = (store: StoreType) => {
    setStoreToDelete(store);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteStore = async () => {
    if (storeToDelete) {
      try {
        await deleteStore(storeToDelete.id);
        setIsDeleteModalOpen(false);
        setStoreToDelete(null);
      } catch (error) {
        console.error("Erro ao excluir loja:", error);
      }
    }
  };

  const cancelDeleteStore = () => {
    setIsDeleteModalOpen(false);
    setStoreToDelete(null);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-destructive mb-4">Erro ao carregar lojas: {error}</p>
          <Button onClick={refresh}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Lojas</h2>
          <p className="text-muted-foreground">
            Gestão de lojas e filiais
          </p>
        </div>
        <Button
          className="bg-gradient-primary hover:opacity-90"
          onClick={handleCreateStore}
          data-testid="add-store"
        >
          <Plus className="mr-2 h-4 w-4" />
          Nova Loja
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Lojas
            </CardTitle>
            <Store className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stores.length}</div>
            <p className="text-xs text-muted-foreground">
              lojas cadastradas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Lojas Ativas
            </CardTitle>
            <Store className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {stores.filter(store => store.isActive).length}
            </div>
            <p className="text-xs text-muted-foreground">
              lojas operacionais
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Cidades
            </CardTitle>
            <MapPin className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(stores.map(store => store.city)).size}
            </div>
            <p className="text-xs text-muted-foreground">
              cidades atendidas
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>
            Encontre lojas específicas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome ou cidade..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Button variant="outline">
              Filtros Avançados
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Carregando lojas...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredStores.map((store) => (
            <Card key={store.id} className="transition-all hover:shadow-elegant store-card" data-testid={`store-card-${store.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{store.name}</CardTitle>
                    <CardDescription>
                      <MapPin className="inline h-3 w-3 mr-1" />
                      {store.address}, {store.city}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(store.isActive)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    Cadastrada em: {new Date(store.createdAt).toLocaleDateString('pt-BR')}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEditStore(store)}
                      data-testid="edit-store"
                    >
                      <Edit className="mr-1 h-3 w-3" />
                      Editar
                    </Button>
                    {store.isActive ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-warning hover:text-warning"
                        onClick={() => deactivateStore(store.id)}
                      >
                        Desativar
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-success hover:text-success"
                        onClick={() => activateStore(store.id)}
                      >
                        Ativar
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDeleteStore(store)}
                      disabled={isDeleting}
                      data-testid="delete-store"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredStores.length === 0 && (
        <div className="text-center py-12">
          <Store className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhuma loja encontrada</h3>
          <p className="text-muted-foreground">
            {searchTerm ? "Tente ajustar os filtros de busca" : "Comece cadastrando sua primeira loja"}
          </p>
        </div>
      )}

      {/* Paginação */}
      {totalPages > 1 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Página {page} de {totalPages} ({total} lojas)
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={prevPage}
                  disabled={page === 1}
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={nextPage}
                  disabled={page === totalPages}
                >
                  Próxima
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modal de Loja */}
      <StoreModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveStore}
        store={editingStore}
        isLoading={isCreating || isUpdating}
      />

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={cancelDeleteStore}
        onConfirm={confirmDeleteStore}
        title="Excluir Loja"
        description={`Tem certeza que deseja excluir a loja "${storeToDelete?.name}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="destructive"
        isLoading={isDeleting}
      />
    </div>
  );
}
