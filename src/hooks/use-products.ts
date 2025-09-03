import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsService, Product, CreateProductData, UpdateProductData } from '@/services/products.service';
import { toast } from 'sonner';

export const useProducts = () => {
  const queryClient = useQueryClient();

  const {
    data: products = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['products'],
    queryFn: productsService.getAll,
  });

  const createProductMutation = useMutation({
    mutationFn: productsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Produto criado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar produto: ${error.message}`);
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductData }) =>
      productsService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Produto atualizado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar produto: ${error.message}`);
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: productsService.delete,
    onSuccess: (_, deletedId) => {
      console.log('Produto deletado com sucesso, ID:', deletedId);

      // Invalida a query para forçar refetch dos dados atualizados
      queryClient.invalidateQueries({ queryKey: ['products'] });

      toast.success('Produto excluído com sucesso!');
    },
    onError: (error: Error) => {
      console.error('Erro ao deletar produto:', error);
      if (error.message.includes('não encontrado')) {
        toast.error('Produto não encontrado ou já foi deletado');
        // Força atualização da lista se o produto não foi encontrado
        queryClient.invalidateQueries({ queryKey: ['products'] });
      } else {
        toast.error(`Erro ao excluir produto: ${error.message}`);
      }
    },
  });

  const createProduct = (data: CreateProductData) => {
    return createProductMutation.mutateAsync(data);
  };

  const updateProduct = (id: string, data: UpdateProductData) => {
    return updateProductMutation.mutateAsync({ id, data });
  };

  const deleteProduct = (id: string) => {
    return deleteProductMutation.mutateAsync(id);
  };

  return {
    products,
    isLoading,
    error,
    refetch,
    createProduct,
    updateProduct,
    deleteProduct,
    isCreating: createProductMutation.isPending,
    isUpdating: updateProductMutation.isPending,
    isDeleting: deleteProductMutation.isPending,
  };
};

export const useProduct = (id: string) => {
  const queryClient = useQueryClient();

  const {
    data: product,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productsService.getById(id),
    enabled: !!id,
  });

  const updateProductMutation = useMutation({
    mutationFn: (data: UpdateProductData) => productsService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product', id] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Produto atualizado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao atualizar produto: ${error.message}`);
    },
  });

  const updateProduct = (data: UpdateProductData) => {
    return updateProductMutation.mutateAsync(data);
  };

  return {
    product,
    isLoading,
    error,
    updateProduct,
    isUpdating: updateProductMutation.isPending,
  };
}; 