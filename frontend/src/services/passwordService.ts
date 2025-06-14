import { ApiResponse } from '../types';
import api from './api';
export const passwordService = {
  requestReset: async (email: string): Promise<string> => {
    const response = await api.post<ApiResponse<string>>('/api/password/request-reset', null, {
      params: { email }
    });
    return response.data.data;
  },
  resetPassword: async (token: string, newPassword: string): Promise<string> => {
    const response = await api.post<ApiResponse<string>>('/api/password/reset', null, {
      params: { token, newPassword }
    });
    return response.data.data;
  }
};
export default passwordService;
