import { apiService } from './api';
import { API_CONFIG } from '@/config/api';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  cost: number;
  sku: string;
  category: string;
  storeId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductData {
  name: string;
  description: string;
  price: number;
  cost: number;
  sku: string;
  category: string;
  storeId: string;
}

export interface UpdateProductData extends Partial<CreateProductData> {
  id: string;
}

export class ProductsService {
  async getAll(): Promise<Product[]> {
    const response = await apiService.get<Product[]>(API_CONFIG.ENDPOINTS.PRODUCTS);
    return response.data;
  }

  async getById(id: string): Promise<Product> {
    const response = await apiService.get<Product>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`);
    return response.data;
  }

  async create(productData: CreateProductData): Promise<Product> {
    const response = await apiService.post<Product>(API_CONFIG.ENDPOINTS.PRODUCTS, productData);
    return response.data;
  }

  async update(productData: UpdateProductData): Promise<Product> {
    const response = await apiService.put<Product>(
      `${API_CONFIG.ENDPOINTS.PRODUCTS}/${productData.id}`,
      productData
    );
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await apiService.delete(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`);
  }

  async getByStore(storeId: string): Promise<Product[]> {
    const response = await apiService.get<Product[]>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/store/${storeId}`);
    return response.data;
  }
}

export const productsService = new ProductsService(); 