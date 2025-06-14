import { ApiResponse, UserLoginResponse } from '../types';
import api from './api';
export const otpService = {
  sendOtp: async (email: string): Promise<string> => {
    const response = await api.post<ApiResponse<string>>('/api/otp/send', null, {
      params: { email }
    });
    return response.data.data;
  },
  verifyOtp: async (email: string, otp: string): Promise<UserLoginResponse> => {
    const response = await api.post<ApiResponse<UserLoginResponse>>('/api/otp/verify', null, {
      params: { email, otp }
    });
    return response.data.data;
  },
  checkOtpStatus: async (email: string): Promise<boolean> => {
    const response = await api.get('/api/otp/status', {
      params: { email }
    });
    return response.data.data;
  }
};
export default otpService;
