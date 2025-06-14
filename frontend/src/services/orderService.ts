import api from './api';
import { OrderRequest, OrderResponse } from '../types';
import { localCartService } from './localCartService';
export const orderService = {
  createOrder: async (orderData: OrderRequest): Promise<OrderResponse> => {
    const response = await api.post('/api/orders', orderData);
    localCartService.clearLocalCart();
    return response.data.data;
  },
  getUserOrders: async (): Promise<OrderResponse[]> => {
    const response = await api.get('/api/orders/my-orders');
    return response.data.data;
  },
  getOrderById: async (orderId: number): Promise<OrderResponse> => {
    const response = await api.get(`/api/orders/${orderId}`);
    return response.data.data;
  },
  cancelOrder: async (orderId: number): Promise<void> => {
    await api.patch(`/api/orders/${orderId}/cancel`);
  },
};
