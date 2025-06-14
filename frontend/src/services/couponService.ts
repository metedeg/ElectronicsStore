import api from './api';
import { CouponResponse } from '../types';
export const couponService = {
  validateCoupon: async (couponCode: string, totalAmount: number): Promise<CouponResponse> => {
    const response = await api.post('/api/coupons/validate', {
      code: couponCode,
      orderAmount: totalAmount
    });
    return response.data.data;
  },
};
