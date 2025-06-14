import axios from 'axios';
import { ReviewRequest, ReviewResponse, ApiResponse } from '../types';
import api from './api';
export const reviewService = {
  addReview: async (reviewData: ReviewRequest): Promise<ReviewResponse> => {
    const response = await api.post<ApiResponse<ReviewResponse>>('/api/reviews', reviewData);
    return response.data.data;
  },
  getProductReviews: async (productId: number): Promise<ReviewResponse[]> => {
    const response = await api.get<ApiResponse<ReviewResponse[]>>(`/api/reviews/product/${productId}`);
    return response.data.data;
  },
  getMyReviews: async (): Promise<ReviewResponse[]> => {
    const response = await api.get<ApiResponse<ReviewResponse[]>>('/api/reviews/my-reviews');
    return response.data.data;
  },
  updateReview: async (reviewId: number, reviewData: ReviewRequest): Promise<ReviewResponse> => {
    const response = await api.put<ApiResponse<ReviewResponse>>(`/api/reviews/${reviewId}`, reviewData);
    return response.data.data;
  },
  deleteReview: async (reviewId: number): Promise<void> => {
    await api.delete(`/api/reviews/${reviewId}`);
  },
  deleteReviewAsAdmin: async (reviewId: number): Promise<void> => {
    await api.delete(`/api/reviews/${reviewId}/admin`);
  },
  getAverageRating: async (productId: number): Promise<number> => {
    const response = await api.get<ApiResponse<number>>(`/api/reviews/product/${productId}/average-rating`);
    return response.data.data;
  },
  getReviewCount: async (productId: number): Promise<number> => {
    const response = await api.get<ApiResponse<number>>(`/api/reviews/product/${productId}/count`);
    return response.data.data;
  },
  hasUserReviewed: async (productId: number): Promise<boolean> => {
    const response = await api.get<ApiResponse<boolean>>(`/api/reviews/product/${productId}/has-reviewed`);
    return response.data.data;
  },
  hasUserPurchased: async (productId: number): Promise<boolean> => {
    const response = await api.get<ApiResponse<boolean>>(`/api/reviews/product/${productId}/has-purchased`);
    return response.data.data;
  }
};
export default reviewService;
