import api from './api';
import { AuthResponse, LoginInput, RegisterInput, User, ApiResponse } from '@/types';

export const authService = {
  login: async (data: LoginInput): Promise<ApiResponse<AuthResponse>> => {
    return await api.post('/auth/login', data);
  },
  
  register: async (data: RegisterInput): Promise<ApiResponse<AuthResponse>> => {
    return await api.post('/auth/register', data);
  },

  logout: async (): Promise<ApiResponse<null>> => {
    return await api.post('/auth/logout');
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    return await api.get('/auth/me');
  },

  updateProfile: async (formData: FormData): Promise<ApiResponse<User>> => {
    return await api.put('/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};
