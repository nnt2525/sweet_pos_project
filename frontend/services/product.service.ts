import api from './api';
import { Product, ProductFilters, ApiResponse, Category } from '@/types';

export const productService = {
  getProducts: async (filters?: ProductFilters): Promise<ApiResponse<Product[]>> => {
    return await api.get('/products', { params: filters });
  },

  getProductById: async (id: string): Promise<ApiResponse<Product>> => {
    return await api.get(`/products/${id}`);
  },
  
  getCategories: async (): Promise<ApiResponse<Category[]>> => {
    return await api.get('/categories');
  },
};

export const adminProductService = {
  createProduct: async (formData: FormData): Promise<ApiResponse<Product>> => {
    return await api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  updateProduct: async (id: string, formData: FormData): Promise<ApiResponse<Product>> => {
    return await api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  deleteProduct: async (id: string): Promise<ApiResponse<null>> => {
    return await api.delete(`/products/${id}`);
  },
};
