import api from './api';
import { UserLoginRequest, UserRegisterRequest, UserLoginResponse, UserResponse } from '../types';
export const authService = {
  login: async (credentials: UserLoginRequest): Promise<UserLoginResponse> => {
    const response = await api.post('/auth/login', credentials);
    return response.data.data;
  },
  register: async (userData: UserRegisterRequest): Promise<UserResponse> => {
    const response = await api.post('/auth/signup', userData);
    return response.data.data;
  },
  refreshToken: async (refreshToken: string): Promise<{ accessToken: string }> => {
    const response = await api.post('/auth/refresh', { refreshToken });
    return response.data.data;
  },
  logout: async (): Promise<void> => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      try {
        await api.post('/auth/logout', { refreshToken });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },
  verifyEmail: async (token: string): Promise<string> => {
    console.log('🌐 AuthService: Making API call to verify email with token:', token);
    try {
      const response = await api.get(`/auth/verify-email?token=${token}`);
      console.log('✅ AuthService: API response received:', response);
      console.log('Response data:', response.data);
      return response.data.data;
    } catch (error) {
      console.log('❌ AuthService: API call failed:', error);
      throw error;
    }
  },
  resendVerificationEmail: async (email: string): Promise<string> => {
    const response = await api.post('/auth/resend-verification', { email });
    return response.data.data;
  },
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('accessToken');
  },
  getCurrentUser: async (): Promise<UserResponse> => {
    const response = await api.get('/auth/me');
    return response.data.data;
  },
};
