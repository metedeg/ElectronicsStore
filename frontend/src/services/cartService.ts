import api from './api';
import { CartResponse, CartRequest } from '../types';
import { localCartService } from './localCartService';
export const cartService = {
  getCart: async (isAuthenticated: boolean): Promise<{ data: CartResponse }> => {
    if (!isAuthenticated) {
      const localCart = localCartService.getLocalCart();
      const cartResponse = localCartService.convertToCartResponse(localCart);
      return { data: cartResponse };
    }
    const token = localStorage.getItem('accessToken');
    if (!token) {
      console.warn('No token found but isAuthenticated is true, using local cart');
      const localCart = localCartService.getLocalCart();
      const cartResponse = localCartService.convertToCartResponse(localCart);
      return { data: cartResponse };
    }
    try {
      const response = await api.get('/api/cart');
      return { data: response.data.data };
    } catch (error: any) {
      if (error.response?.status === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        console.warn('Authentication expired, falling back to local cart');
        const localCart = localCartService.getLocalCart();
        const cartResponse = localCartService.convertToCartResponse(localCart);
        return { data: cartResponse };
      }
      if (error.response?.status === 500) {
        console.warn('Server error, falling back to local cart');
        const localCart = localCartService.getLocalCart();
        const cartResponse = localCartService.convertToCartResponse(localCart);
        return { data: cartResponse };
      }
      if (error.message?.includes('Backend server is not available')) {
        console.warn('Backend server unavailable, using local cart');
        const localCart = localCartService.getLocalCart();
        const cartResponse = localCartService.convertToCartResponse(localCart);
        return { data: cartResponse };
      }
      throw error;
    }
  },
  addToCart: async (request: CartRequest, isAuthenticated: boolean, productName?: string, productImageUrl?: string | null, productPrice?: number, currentStock?: number): Promise<CartResponse> => {
    const MAX_QUANTITY_PER_ITEM = 10; // Maximum 10 items per product
    if (request.quantity <= 0) {
      throw new Error('Quantity must be greater than 0');
    }
    if (request.quantity > MAX_QUANTITY_PER_ITEM) {
      throw new Error(`Maximum quantity per item is ${MAX_QUANTITY_PER_ITEM}`);
    }
    if (currentStock !== undefined && request.quantity > currentStock) {
      throw new Error(`Only ${currentStock} items available in stock`);
    }
    if (!isAuthenticated) {
      if (!productName || productPrice === undefined) {
        throw new Error('Product details required for local cart');
      }
      const localCart = localCartService.getLocalCart();
      const existingItem = localCart.items.find(item => item.productId === request.productId);
      const totalQuantity = (existingItem?.quantity || 0) + request.quantity;
      if (totalQuantity > MAX_QUANTITY_PER_ITEM) {
        throw new Error(`Maximum quantity per item is ${MAX_QUANTITY_PER_ITEM}. You already have ${existingItem?.quantity || 0} in your cart.`);
      }
      if (currentStock !== undefined && totalQuantity > currentStock) {
        throw new Error(`Cannot add ${request.quantity} items. Only ${currentStock - (existingItem?.quantity || 0)} more available.`);
      }
      const updatedLocalCart = localCartService.addToLocalCart(
        request.productId,
        productName,
        productImageUrl || null,
        productPrice,
        request.quantity
      );
      return localCartService.convertToCartResponse(updatedLocalCart);
    }
    try {
      const response = await api.post('/api/cart/add', request);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.status === 401 || error.response?.status === 500 || error.message?.includes('Backend server is not available')) {
        console.warn('Backend cart failed, falling back to local cart');
        if (!productName || productPrice === undefined) {
          throw new Error('Product details required for local cart fallback');
        }
        const localCart = localCartService.getLocalCart();
        const existingItem = localCart.items.find(item => item.productId === request.productId);
        const totalQuantity = (existingItem?.quantity || 0) + request.quantity;
        if (totalQuantity > MAX_QUANTITY_PER_ITEM) {
          throw new Error(`Maximum quantity per item is ${MAX_QUANTITY_PER_ITEM}. You already have ${existingItem?.quantity || 0} in your cart.`);
        }
        if (currentStock !== undefined && totalQuantity > currentStock) {
          throw new Error(`Cannot add ${request.quantity} items. Only ${currentStock - (existingItem?.quantity || 0)} more available.`);
        }
        const updatedLocalCart = localCartService.addToLocalCart(
          request.productId,
          productName,
          productImageUrl || null,
          productPrice,
          request.quantity
        );
        return localCartService.convertToCartResponse(updatedLocalCart);
      }
      throw error;
    }
  },
  updateCartItem: async (request: CartRequest, isAuthenticated: boolean): Promise<CartResponse> => {
    if (!isAuthenticated) {
      const localCart = localCartService.updateLocalCartItem(request.productId, request.quantity);
      return localCartService.convertToCartResponse(localCart);
    }
    const response = await api.put('/api/cart/update', request);
    return response.data.data;
  },
  removeFromCart: async (productId: number, isAuthenticated: boolean): Promise<CartResponse> => {
    if (!isAuthenticated) {
      const localCart = localCartService.removeFromLocalCart(productId);
      return localCartService.convertToCartResponse(localCart);
    }
    const response = await api.delete(`/api/cart/remove/${productId}`);
    return response.data.data;
  },
  clearCart: async (isAuthenticated: boolean): Promise<void> => {
    if (!isAuthenticated) {
      localCartService.clearLocalCart();
      return;
    }
    await api.delete('/api/cart/clear');
  },
  mergeGuestCart: async (): Promise<CartResponse | null> => {
    const localCart = localCartService.getLocalCart();
    if (localCart.items.length === 0) {
      return null;
    }
    try {
      const cartResponse = localCartService.convertToCartResponse(localCart);
      const response = await api.post('/api/cart/merge', cartResponse);
      localCartService.clearLocalCart();
      return response.data.data;
    } catch (error) {
      console.error('Failed to merge guest cart:', error);
      throw error;
    }
  },
};
