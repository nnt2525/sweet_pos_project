import api from './api';
import { Review, ApiResponse } from '@/types';

export const reviewService = {
  getProductReviews: async (productId: string, page: number = 1): Promise<ApiResponse<{reviews: Review[], avgRating: number, totalReviews: number}>> => {
    return await api.get(`/reviews/product/${productId}`, { params: { page } });
  },

  createReview: async (productId: string, rating: number, comment?: string): Promise<ApiResponse<Review>> => {
    return await api.post('/reviews', { productId, rating, comment });
  },

  deleteReview: async (id: string): Promise<ApiResponse<null>> => {
    return await api.delete(`/reviews/${id}`);
  }
};
