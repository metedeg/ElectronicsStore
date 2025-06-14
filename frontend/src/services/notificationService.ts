import { NotificationResponse, ApiResponse } from '../types';
import api from './api';
export const notificationService = {
  getNotifications: async (): Promise<NotificationResponse[]> => {
    const response = await api.get<ApiResponse<NotificationResponse[]>>('/api/notifications');
    return response.data.data;
  },
  getUnreadNotifications: async (): Promise<NotificationResponse[]> => {
    const response = await api.get<ApiResponse<NotificationResponse[]>>('/api/notifications/unread');
    return response.data.data;
  },
  markAsRead: async (notificationId: number): Promise<void> => {
    await api.patch(`/api/notifications/${notificationId}/mark-read`);
  },
  markAllAsRead: async (): Promise<void> => {
    await api.patch('/api/notifications/mark-all-read');
  }
};
export default notificationService;
