import api from './api';
import { Cart, CouponResult, ApiResponse } from '@/types';

export const cartService = {
  getCart: async (): Promise<ApiResponse<Cart>> => {
    return await api.get('/cart');
  },

  addToCart: async (productId: string, quantity: number = 1): Promise<ApiResponse<null>> => {
    return await api.post('/cart/items', { productId, quantity });
  },

  updateCartItem: async (itemId: string, quantity: number): Promise<ApiResponse<null>> => {
    return await api.put(`/cart/items/${itemId}`, { quantity });
  },

  removeFromCart: async (itemId: string): Promise<ApiResponse<null>> => {
    return await api.delete(`/cart/items/${itemId}`);
  },

  clearCart: async (): Promise<ApiResponse<null>> => {
    return await api.delete('/cart');
  },

  validateCoupon: async (code: string, orderAmount: number): Promise<ApiResponse<CouponResult>> => {
    return await api.post('/cart/coupon', { code, orderAmount });
  }
};
