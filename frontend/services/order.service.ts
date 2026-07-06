import api from './api';
import { Order, CheckoutInput, ApiResponse } from '@/types';

export const orderService = {
  checkout: async (data: CheckoutInput): Promise<ApiResponse<Order>> => {
    return await api.post('/orders/checkout', data);
  },

  getMyOrders: async (page: number = 1, limit: number = 10): Promise<ApiResponse<Order[]>> => {
    return await api.get('/orders/my', { params: { page, limit } });
  },

  getOrderById: async (id: string): Promise<ApiResponse<Order>> => {
    return await api.get(`/orders/${id}`);
  }
};

export const adminOrderService = {
  getAllOrders: async (page: number = 1, limit: number = 10, status?: string): Promise<ApiResponse<Order[]>> => {
    return await api.get('/orders/admin/all', { params: { page, limit, status } });
  },

  updateOrderStatus: async (id: string, status: string, paymentStatus?: string): Promise<ApiResponse<Order>> => {
    return await api.put(`/orders/${id}/status`, { status, paymentStatus });
  }
};
