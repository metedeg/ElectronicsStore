import axios from 'axios';
import { ApiResponse } from '../types';
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      if (status === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(new Error('Your session has expired. Please log in again.'));
      }
      if (status === 403) {
        return Promise.reject(new Error('You do not have permission to perform this action.'));
      }
      if (status === 404) {
        return Promise.reject(new Error('The requested resource was not found.'));
      }
      if (status === 500) {
        return Promise.reject(new Error('Internal server error. Please try again later.'));
      }
      if (data && data.message) {
        return Promise.reject(new Error(data.message));
      }
      return Promise.reject(new Error(`Request failed with status ${status}`));
    } else if (error.request) {
      if (error.code === 'ERR_NETWORK' || error.message.includes('ERR_CONNECTION_REFUSED')) {
        return Promise.reject(new Error('Backend server is not available. Using local functionality.'));
      }
      return Promise.reject(new Error('Network error. Please check your internet connection.'));
    } else {
      return Promise.reject(new Error('An unexpected error occurred.'));
    }
  }
);
export const handleApiResponse = <T>(response: { data: ApiResponse<T> }): T => {
  if (response.data.result === 'SUCCESS') {
    return response.data.data;
  } else {
    throw new Error(response.data.message);
  }
};
export default api;
