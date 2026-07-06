import api from './api';
import { DashboardStats, SalesChartData, OrderStatusStat, Product, Order, ApiResponse } from '@/types';

export const dashboardService = {
  getStats: async (): Promise<ApiResponse<DashboardStats>> => {
    return await api.get('/dashboard/stats');
  },

  getTopProducts: async (): Promise<ApiResponse<Product[]>> => {
    return await api.get('/dashboard/top-products');
  },

  getRecentOrders: async (): Promise<ApiResponse<Order[]>> => {
    return await api.get('/dashboard/recent-orders');
  },

  getSalesChart: async (): Promise<ApiResponse<SalesChartData[]>> => {
    return await api.get('/dashboard/sales-chart');
  },

  getOrderStatusStats: async (): Promise<ApiResponse<OrderStatusStat[]>> => {
    return await api.get('/dashboard/order-status');
  }
};
