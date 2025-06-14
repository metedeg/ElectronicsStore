import api from './api';
import { WishlistRequest, WishlistResponse } from '../types';
export const wishlistService = {
  addToWishlist: async (productId: number): Promise<WishlistResponse> => {
    const response = await api.post('/api/wishlist/add', { productId });
    return response.data.data;
  },
  removeFromWishlist: async (productId: number): Promise<void> => {
    await api.delete(`/api/wishlist/remove/${productId}`);
  },
  getUserWishlist: async (): Promise<WishlistResponse[]> => {
    const response = await api.get('/api/wishlist');
    return response.data.data;
  },
  isProductInWishlist: async (productId: number): Promise<boolean> => {
    const response = await api.get(`/api/wishlist/check/${productId}`);
    return response.data.data;
  },
  clearWishlist: async (): Promise<void> => {
    await api.delete('/api/wishlist/clear');
  },
  getWishlistCount: async (): Promise<number> => {
    const response = await api.get('/api/wishlist/count');
    return response.data.data;
  },
};
