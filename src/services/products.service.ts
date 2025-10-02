import { apiService, ApiResponse } from './api';

export interface Product {
  id: string;
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  price: number;
  costPrice?: number;
  category?: string;
  brand?: string;
  weight?: number;
  dimensions?: string;
  stock?: number;
  isActive: boolean;
  storeId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductData {
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  price: number;
  costPrice?: number;
  category?: string;
  brand?: string;
  weight?: number;
  dimensions?: string;
  stock?: number;
  storeId: string;
}

export interface UpdateProductData {
  name?: string;
  description?: string;
  sku?: string;
  barcode?: string;
  price?: number;
  costPrice?: number;
  category?: string;
  brand?: string;
  weight?: number;
  dimensions?: string;
  stock?: number;
  isActive?: boolean;
}

export class ProductsService {
  private baseEndpoint = '/api/v1/products';

  getAll = async (): Promise<Product[]> => {
    if (!apiService) {
      throw new Error('API service not initialized');
    }
    const response = await apiService.get<Product[]>(this.baseEndpoint);
    // O backend retorna um array diretamente, não um objeto com propriedade data
    const products = Array.isArray(response.data) ? response.data : [];

    // Convert string prices to numbers
    return products.map(product => {
      //console.log('🔍 Product stock data:', product.stock);
      return {
        ...product,
        price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
        costPrice: product.costPrice && typeof product.costPrice === 'string' ? parseFloat(product.costPrice) : product.costPrice,
        stock: product.stock ? (typeof product.stock === 'object' ? product.stock.quantity : (typeof product.stock === 'string' ? parseInt(product.stock) : product.stock)) : 0,
        isActive: product.isActive !== undefined ? product.isActive : true,
      };
    });
  }

  getById = async (id: string): Promise<Product> => {
    const response = await apiService.get<Product>(`${this.baseEndpoint}/${id}`);
    const product = response.data;

    // Convert string prices to numbers
    return {
      ...product,
      price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
      costPrice: product.costPrice && typeof product.costPrice === 'string' ? parseFloat(product.costPrice) : product.costPrice,
      stock: product.stock ? (typeof product.stock === 'object' ? product.stock.quantity : (typeof product.stock === 'string' ? parseInt(product.stock) : product.stock)) : 0,
      isActive: product.isActive !== undefined ? product.isActive : true,
    };
  }

  create = async (productData: CreateProductData): Promise<Product> => {
    const response = await apiService.post<Product>(this.baseEndpoint, productData);
    const product = response.data;

    // Convert string prices to numbers
    return {
      ...product,
      price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
      costPrice: product.costPrice && typeof product.costPrice === 'string' ? parseFloat(product.costPrice) : product.costPrice,
      stock: product.stock ? (typeof product.stock === 'object' ? product.stock.quantity : (typeof product.stock === 'string' ? parseInt(product.stock) : product.stock)) : 0,
      isActive: product.isActive !== undefined ? product.isActive : true,
    };
  }

  update = async (id: string, productData: UpdateProductData): Promise<Product> => {
    const response = await apiService.put<Product>(`${this.baseEndpoint}/${id}`, productData);
    const product = response.data;

    // Convert string prices to numbers
    return {
      ...product,
      price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
      costPrice: product.costPrice && typeof product.costPrice === 'string' ? parseFloat(product.costPrice) : product.costPrice,
      stock: product.stock ? (typeof product.stock === 'object' ? product.stock.quantity : (typeof product.stock === 'string' ? parseInt(product.stock) : product.stock)) : 0,
      isActive: product.isActive !== undefined ? product.isActive : true,
    };
  }

  delete = async (id: string): Promise<void> => {
    try {
      await apiService.delete(`${this.baseEndpoint}/${id}`);
    } catch (error: any) {
      if (error.message?.includes('404') || error.message?.includes('Not Found')) {
        throw new Error('Produto não encontrado ou já foi deletado');
      }
      throw error;
    }
  }

  getByStore = async (storeId: string): Promise<Product[]> => {
    const response = await apiService.get<Product[]>(`${this.baseEndpoint}/store/${storeId}`);
    const products = response.data;

    // Convert string prices to numbers
    return products.map(product => {
      //console.log('🔍 Product stock data:', product.stock);
      return {
        ...product,
        price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
        costPrice: product.costPrice && typeof product.costPrice === 'string' ? parseFloat(product.costPrice) : product.costPrice,
        stock: product.stock ? (typeof product.stock === 'object' ? product.stock.quantity : (typeof product.stock === 'string' ? parseInt(product.stock) : product.stock)) : 0,
        isActive: product.isActive !== undefined ? product.isActive : true,
      };
    });
  }
}

export const productsService = new ProductsService(); 