import axios from 'axios';
import { UserResponse, ProductImageResponse, ProductImageRequest } from '../types';
const API_BASE_URL = 'http://localhost:8080/api';
const adminApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  console.log('Admin API Request:', {
    url: config.url,
    method: config.method,
    hasToken: !!token,
    tokenPreview: token ? `${token.substring(0, 20)}...` : 'none'
  });
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
adminApi.interceptors.response.use(
  (response) => {
    console.log('Admin API Success:', {
      url: response.config.url,
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('Admin API Error:', {
      url: error.config?.url,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    return Promise.reject(error);
  }
);
export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalProducts: number;
  lowStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  monthlyRevenue: number;
}
export interface RecentActivity {
  id: string | number;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  color: string;
}
export interface SystemAlert {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}
export const adminService = {
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await adminApi.get('/admin/dashboard/stats');
    return response.data.data;
  },
  getRecentActivities: async (): Promise<RecentActivity[]> => {
    const response = await adminApi.get('/admin/dashboard/recent-activities');
    return response.data.data;
  },
  getSystemAlerts: async (): Promise<SystemAlert[]> => {
    const response = await adminApi.get('/admin/dashboard/system-alerts');
    return response.data.data;
  },
  getAllUsers: async (page = 0, size = 10, search?: string): Promise<{
    content: UserResponse[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
  }> => {
    try {
      const params = new URLSearchParams({ 
        page: page.toString(), 
        size: size.toString() 
      });
      if (search && search.trim() !== '') {
        params.append('search', search.trim());
      }
      const url = `/admin/users?${params}`;
      console.log('Fetching users from:', url, 'with search:', search);
      const response = await adminApi.get(url);
      console.log('Users API Response:', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching users:', error);
      if (axios.isAxiosError(error) && error.response?.status === 500) {
        return {
          content: [],
          totalElements: 0,
          totalPages: 0,
          currentPage: 0,
        };
      }
      throw error;
    }
  },
  getUserById: async (userId: number): Promise<UserResponse> => {
    const response = await adminApi.get(`/admin/users/${userId}`);
    return response.data.data;
  },
  updateUserStatus: async (userId: number, isEnabled: boolean): Promise<void> => {
    await adminApi.patch(`/admin/users/${userId}/status`, { isEnabled });
  },
  updateUser: async (userId: number, userData: any): Promise<UserResponse> => {
    const response = await adminApi.put(`/admin/users/${userId}`, userData);
    return response.data.data;
  },
  deleteUser: async (userId: number): Promise<void> => {
    await adminApi.delete(`/admin/users/${userId}`);
  },
  searchUsers: async (query: string): Promise<UserResponse[]> => {
    const response = await adminApi.get(`/admin/users/search?q=${query}`);
    return response.data.data;
  },
  getAllOrders: async (page = 0, size = 10, status?: string, search?: string): Promise<{
    content: any[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
  }> => {
    const params = new URLSearchParams({ page: page.toString(), size: size.toString() });
    if (status) params.append('status', status);
    if (search && search.trim()) params.append('search', search.trim());
    const response = await adminApi.get(`/admin/orders?${params}`);
    return response.data.data;
  },
  updateOrderStatus: async (orderId: number, status: string): Promise<void> => {
    await adminApi.patch(`/admin/orders/${orderId}/status`, { status });
  },
  quickCancelOrder: async (orderId: number): Promise<void> => {
    await adminApi.patch(`/admin/orders/${orderId}/cancel`);
  },
  quickDeliverOrder: async (orderId: number): Promise<void> => {
    await adminApi.patch(`/admin/orders/${orderId}/deliver`);
  },
  getAllProductsAdmin: async (page = 0, size = 10, search?: string): Promise<{
    content: any[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
  }> => {
    try {
      const params = new URLSearchParams({ 
        page: page.toString(), 
        size: size.toString() 
      });
      if (search && search.trim() !== '') {
        params.append('search', search.trim());
      }
      const url = `/admin/products?${params}`;
      console.log('Fetching products from:', url, 'with search:', search);
      const response = await adminApi.get(url);
      console.log('Products API Response:', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching products:', error);
      if (axios.isAxiosError(error) && error.response?.status === 500) {
        return {
          content: [],
          totalElements: 0,
          totalPages: 0,
          currentPage: 0,
        };
      }
      throw error;
    }
  },
  getProductById: async (productId: number): Promise<any> => {
    const response = await adminApi.get(`/admin/products/${productId}`);
    return response.data.data;
  },
  createProduct: async (productData: any): Promise<any> => {
    const response = await adminApi.post('/admin/products', productData);
    return response.data.data;
  },
  updateProduct: async (productId: number, productData: any): Promise<any> => {
    const response = await adminApi.put(`/admin/products/${productId}`, productData);
    return response.data.data;
  },
  deleteProduct: async (productId: number): Promise<void> => {
    await adminApi.delete(`/admin/products/${productId}`);
  },
  updateProductStock: async (productId: number, stock: number): Promise<void> => {
    await adminApi.patch(`/admin/products/${productId}/stock`, { stock });
  },
  getAllCategoriesAdmin: async (): Promise<any[]> => {
    const response = await adminApi.get('/admin/categories');
    return response.data.data;
  },
  createCategory: async (categoryData: { name: string; description?: string }): Promise<any> => {
    const response = await adminApi.post('/admin/categories', categoryData);
    return response.data.data;
  },
  updateCategory: async (categoryId: number, categoryData: { name: string; description?: string }): Promise<any> => {
    const response = await adminApi.put(`/admin/categories/${categoryId}`, categoryData);
    return response.data.data;
  },
  deleteCategory: async (categoryId: number): Promise<void> => {
    await adminApi.delete(`/admin/categories/${categoryId}`);
  },
  getAllBrandsAdmin: async (): Promise<any[]> => {
    const response = await adminApi.get('/admin/brands');
    return response.data.data;
  },
  createBrand: async (brandData: { name: string; description?: string }): Promise<any> => {
    const response = await adminApi.post('/admin/brands', brandData);
    return response.data.data;
  },
  updateBrand: async (brandId: number, brandData: { name: string; description?: string }): Promise<any> => {
    const response = await adminApi.put(`/admin/brands/${brandId}`, brandData);
    return response.data.data;
  },
  deleteBrand: async (brandId: number): Promise<void> => {
    await adminApi.delete(`/admin/brands/${brandId}`);
  },
  getProductImages: async (productId: number): Promise<ProductImageResponse[]> => {
    const response = await adminApi.get(`/admin/products/${productId}/images`);
    return response.data.data;
  },
  getPrimaryProductImage: async (productId: number): Promise<ProductImageResponse | null> => {
    try {
      const response = await adminApi.get(`/admin/products/${productId}/images/primary`);
      return response.data.data;
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null; // No primary image found
      }
      throw error;
    }
  },
  uploadProductImage: async (productId: number, file: File): Promise<ProductImageResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await adminApi.post(`/admin/products/${productId}/images/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },
  addProductImageByUrl: async (productId: number, imageRequest: Omit<ProductImageRequest, 'productId'>): Promise<ProductImageResponse> => {
    const response = await adminApi.post(`/admin/products/${productId}/images/add-by-url`, {
      ...imageRequest,
      productId,
    });
    return response.data.data;
  },
  updateProductImage: async (imageId: number, imageRequest: Partial<ProductImageRequest>): Promise<ProductImageResponse> => {
    const response = await adminApi.put(`/admin/product-images/${imageId}`, imageRequest);
    return response.data.data;
  },
  setProductImageAsPrimary: async (imageId: number): Promise<ProductImageResponse> => {
    const response = await adminApi.put(`/admin/product-images/${imageId}/set-primary`);
    return response.data.data;
  },
  updateProductImageDisplayOrder: async (imageId: number, displayOrder: number): Promise<void> => {
    await adminApi.put(`/admin/product-images/${imageId}/display-order?displayOrder=${displayOrder}`);
  },
  deleteProductImage: async (imageId: number): Promise<void> => {
    await adminApi.delete(`/admin/product-images/${imageId}`);
  },
  deleteAllProductImages: async (productId: number): Promise<void> => {
    await adminApi.delete(`/admin/products/${productId}/images/all`);
  },
  getAllCouponsAdmin: async (): Promise<any[]> => {
    const response = await adminApi.get('/admin/coupons');
    return response.data.data;
  },
  createCoupon: async (couponData: any): Promise<any> => {
    const response = await adminApi.post('/admin/coupons', couponData);
    return response.data.data;
  },
  updateCoupon: async (couponId: number, couponData: any): Promise<any> => {
    const response = await adminApi.put(`/admin/coupons/${couponId}`, couponData);
    return response.data.data;
  },
  deleteCoupon: async (couponId: number): Promise<void> => {
    await adminApi.delete(`/admin/coupons/${couponId}`);
  },
  deactivateCoupon: async (couponId: number): Promise<void> => {
    await adminApi.patch(`/admin/coupons/${couponId}/deactivate`);
  },
  getAllDiscounts: async (): Promise<any[]> => {
    const response = await adminApi.get('/admin/discounts');
    return response.data.data;
  },
  getActiveDiscounts: async (): Promise<any[]> => {
    const response = await adminApi.get('/admin/discounts/active');
    return response.data.data;
  },
  getUpcomingDiscounts: async (): Promise<any[]> => {
    const response = await adminApi.get('/admin/discounts/upcoming');
    return response.data.data;
  },
  getExpiredDiscounts: async (): Promise<any[]> => {
    const response = await adminApi.get('/admin/discounts/expired');
    return response.data.data;
  },
  getDiscountById: async (discountId: number): Promise<any> => {
    const response = await adminApi.get(`/admin/discounts/${discountId}`);
    return response.data.data;
  },
  getDiscountsByProduct: async (productId: number): Promise<any[]> => {
    const response = await adminApi.get(`/admin/discounts/product/${productId}`);
    return response.data.data;
  },
  getActiveDiscountByProduct: async (productId: number): Promise<any | null> => {
    try {
      const response = await adminApi.get(`/admin/discounts/product/${productId}/active`);
      return response.data.data;
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },
  createDiscount: async (discountData: any): Promise<any> => {
    const response = await adminApi.post('/admin/discounts', discountData);
    return response.data.data;
  },
  updateDiscount: async (discountId: number, discountData: any): Promise<any> => {
    const response = await adminApi.put(`/admin/discounts/${discountId}`, discountData);
    return response.data.data;
  },
  deleteDiscount: async (discountId: number): Promise<void> => {
    await adminApi.delete(`/admin/discounts/${discountId}`);
  },
  deactivateDiscount: async (discountId: number): Promise<void> => {
    await adminApi.patch(`/admin/discounts/${discountId}/deactivate`);
  },
  deactivateExpiredDiscounts: async (): Promise<void> => {
    await adminApi.post('/admin/discounts/maintenance/deactivate-expired');
  },
  getAllSupportTickets: async (): Promise<any[]> => {
    const response = await adminApi.get('/admin/support-tickets');
    return response.data.data;
  },
  getSupportTicketById: async (ticketId: number): Promise<any> => {
    const response = await adminApi.get(`/admin/support-tickets/${ticketId}`);
    return response.data.data;
  },
  getTicketReplies: async (ticketId: number): Promise<any[]> => {
    const response = await adminApi.get(`/admin/support-tickets/${ticketId}/replies`);
    return response.data.data;
  },
  replyToSupportTicket: async (ticketId: number, message: string): Promise<void> => {
    await adminApi.post(`/admin/support-tickets/${ticketId}/reply`, { message });
  },
  updateTicketStatus: async (ticketId: number, status: string): Promise<void> => {
    await adminApi.patch(`/admin/support-tickets/${ticketId}/status`, { status });
  },
  deleteSupportTicket: async (ticketId: number): Promise<void> => {
    await adminApi.delete(`/admin/support-tickets/${ticketId}`);
  },
  getSupportTicketStats: async (): Promise<any> => {
    const response = await adminApi.get('/admin/support-tickets/stats');
    return response.data.data;
  },
  getSalesAnalytics: async (): Promise<any> => {
    const response = await adminApi.get('/admin/analytics/sales');
    return response.data.data;
  },
  getProductAnalytics: async (): Promise<any> => {
    const response = await adminApi.get('/admin/analytics/products');
    return response.data.data;
  },
  getUserAnalytics: async (): Promise<any> => {
    const response = await adminApi.get('/admin/analytics/users');
    return response.data.data;
  },
  getAnalyticsOverview: async (): Promise<any> => {
    const response = await adminApi.get('/admin/analytics/overview');
    return response.data.data;
  },
};
export default adminService;
