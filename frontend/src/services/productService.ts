import api from './api';
import { ProductResponse, ProductRequest, CategoryResponse, BrandResponse, ProductImageResponse } from '../types';
export const productService = {
  getProducts: async (params?: { search?: string; category?: string; brand?: string }): Promise<{ data: ProductResponse[] }> => {
    const response = await api.get('/api/products', { params });
    return { data: response.data.data };
  },
  getProductById: async (id: number): Promise<{ data: ProductResponse }> => {
    const response = await api.get(`/api/products/${id}`);
    return { data: response.data.data };
  },
  createProduct: async (productData: ProductRequest): Promise<{ data: ProductResponse }> => {
    const response = await api.post('/api/products', productData);
    return { data: response.data.data };
  },
  updateProduct: async (id: number, productData: ProductRequest): Promise<{ data: ProductResponse }> => {
    const response = await api.put(`/api/products/${id}`, productData);
    return { data: response.data.data };
  },
  deleteProduct: async (id: number): Promise<void> => {
    await api.delete(`/api/products/${id}`);
  },
  getCategories: async (): Promise<{ data: CategoryResponse[] }> => {
    const response = await api.get('/api/categories');
    return { data: response.data.data };
  },
  getBrands: async (): Promise<{ data: BrandResponse[] }> => {
    const response = await api.get('/api/brands');
    return { data: response.data.data };
  },
  searchProducts: async (query: string): Promise<{ data: ProductResponse[] }> => {
    const response = await api.get(`/api/products/search?query=${encodeURIComponent(query)}`);
    return { data: response.data.data };
  },
  getFeaturedProducts: async (): Promise<{ data: ProductResponse[] }> => {
    const response = await api.get('/api/products/featured');
    return { data: response.data.data };
  },
  getProductsByCategory: async (categoryId: number): Promise<{ data: ProductResponse[] }> => {
    const response = await api.get(`/api/products/category/${categoryId}`);
    return { data: response.data.data };
  },
  getProductsByBrand: async (brandId: number): Promise<{ data: ProductResponse[] }> => {
    const response = await api.get(`/api/products/brand/${brandId}`);
    return { data: response.data.data };
  },
  getProductImages: async (productId: number): Promise<ProductImageResponse[]> => {
    const response = await api.get(`/api/product-images/product/${productId}`);
    return response.data.data;
  },
  getPrimaryProductImage: async (productId: number): Promise<ProductImageResponse | null> => {
    try {
      const response = await api.get(`/api/product-images/product/${productId}/primary`);
      return response.data.data;
    } catch (error) {
      return null;
    }
  },
};
