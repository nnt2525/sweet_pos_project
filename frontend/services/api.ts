import axios from 'axios';
import toast from 'react-hot-toast';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Request Interceptor - แนบ Access Token
api.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor - จัดการ Error และ Token Expired (เบื้องต้น)
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ';
    
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      // กรณี 401 Unauthorized อาจจะต้องลบ token และให้ user login ใหม่ 
      // หรือเรียก refresh token (ในโปรเจกต์นี้จะให้ login ใหม่ไปก่อนเพื่อความเรียบง่าย)
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      // window.location.href = '/login';
    } else {
       toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

export default api;
