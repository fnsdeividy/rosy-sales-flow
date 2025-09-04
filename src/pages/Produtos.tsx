import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Package, Edit, Trash2, Loader2 } from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import { Product, CreateProductData, UpdateProductData } from "@/services/products.service";
import { ProductModal } from "@/components/products/ProductModal";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { useAuth } from "@/contexts/auth-context";

export default function Produtos() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const { user, isAuthenticated } = useAuth();
  const {
    products,
    isLoading,
    error,
    createProduct,
    updateProduct,
    deleteProduct,
    isCreating,
    isUpdating,
    isDeleting,
    refetch
  } = useProducts();

  // Debug: verificar se o usuário está logado
  console.log('Produtos - User:', user);
  console.log('Produtos - IsAuthenticated:', isAuthenticated);
  console.log('Produtos - Error:', error);



  // Filtrar produtos baseado no termo de busca
  const filteredProducts = products.filter((product: Product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.category && product.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDeleteProduct = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;

    try {
      await deleteProduct(productToDelete.id);
    } catch (error) {
      console.error("Erro ao excluir produto:", error);
      // O erro já é tratado no hook useProducts
    } finally {
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  const cancelDeleteProduct = () => {
    setIsDeleteModalOpen(false);
    setProductToDelete(null);
  };

  const handleCreateProduct = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (data: CreateProductData | UpdateProductData) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, data as UpdateProductData);
      } else {
        await createProduct(data as CreateProductData);
      }
      setIsModalOpen(false);
      setEditingProduct(null);
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-destructive mb-4">Erro ao carregar produtos</p>
          <p className="text-sm text-muted-foreground mb-4">
            Erro: {error?.message || 'Erro desconhecido'}
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            Usuário logado: {isAuthenticated ? 'Sim' : 'Não'}
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            Token: {localStorage.getItem('auth_token') ? 'Presente' : 'Ausente'}
          </p>
          <Button onClick={() => window.location.reload()}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Produtos</h2>
          <p className="text-muted-foreground">
            Gerencie seu catálogo de produtos
          </p>
        </div>
        <Button
          className="bg-gradient-primary hover:opacity-90"
          onClick={handleCreateProduct}
          data-testid="add-product"
        >
          <Plus className="mr-2 h-4 w-4" />
          Novo Produto
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>
            Encontre produtos específicos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar produtos..."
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
          <span className="ml-2">Carregando produtos...</span>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product: Product) => (
            <Card key={product.id} className="transition-all hover:shadow-elegant hover:-translate-y-1 product-card" data-testid={`product-card-${product.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <Package className="h-8 w-8 text-muted-foreground" />
                  <Badge
                    variant="default"
                    className={product.isActive ? "bg-success" : "bg-destructive"}
                  >
                    {product.isActive ? "Ativo" : "Inativo"}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{product.name}</CardTitle>
                <CardDescription>{product.category}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Preço:</span>
                  <span className="font-semibold text-lg">
                    R$ {product.price.toFixed(2)}
                  </span>
                </div>
                {product.sku && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">SKU:</span>
                    <span className="font-medium text-sm">
                      {product.sku}
                    </span>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEditProduct(product)}
                    data-testid="edit-product"
                  >
                    <Edit className="mr-1 h-3 w-3" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDeleteProduct(product)}
                    disabled={isDeleting}
                    data-testid="delete-product"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Trash2 className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhum produto encontrado</h3>
          <p className="text-muted-foreground">
            {searchTerm ? "Tente ajustar os filtros de busca" : "Comece adicionando seu primeiro produto"}
          </p>
        </div>
      )}

      {/* Modal de Produto */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveProduct}
        product={editingProduct}
        isLoading={isCreating || isUpdating}
      />

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={cancelDeleteProduct}
        onConfirm={confirmDeleteProduct}
        title="Excluir Produto"
        description={`Tem certeza que deseja excluir o produto "${productToDelete?.name}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="destructive"
        isLoading={isDeleting}
      />
    </div>
  );
}