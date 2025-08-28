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
    mutationFn: productsService.update,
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Produto excluído com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(`Erro ao excluir produto: ${error.message}`);
    },
  });

  const createProduct = (data: CreateProductData) => {
    return createProductMutation.mutateAsync(data);
  };

  const updateProduct = (data: UpdateProductData) => {
    return updateProductMutation.mutateAsync(data);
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
    mutationFn: productsService.update,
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