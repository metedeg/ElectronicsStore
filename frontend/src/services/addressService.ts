import api from './api';
import { UserAddressRequest, UserAddressResponse } from '../types';
export const addressService = {
  getUserAddresses: async (): Promise<UserAddressResponse[]> => {
    const response = await api.get('/api/user-addresses');
    return response.data.data;
  },
  createAddress: async (addressData: UserAddressRequest): Promise<UserAddressResponse> => {
    const response = await api.post('/api/user-addresses', addressData);
    return response.data.data;
  },
  updateAddress: async (addressId: number, addressData: UserAddressRequest): Promise<UserAddressResponse> => {
    const response = await api.put(`/api/user-addresses/${addressId}`, addressData);
    return response.data.data;
  },
  deleteAddress: async (addressId: number): Promise<void> => {
    await api.delete(`/api/user-addresses/${addressId}`);
  },
  setDefaultAddress: async (addressId: number): Promise<UserAddressResponse> => {
    const response = await api.put(`/api/user-addresses/${addressId}/default`);
    return response.data.data;
  },
};
