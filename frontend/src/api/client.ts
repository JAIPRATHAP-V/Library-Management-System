import axios from 'axios';
import { ApiResponse } from '../types';

const getApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl) return '/api';
  const trimmed = envUrl.replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    if ((status === 401 || status === 403) && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const refreshEndpoint = (api.defaults.baseURL?.replace(/\/$/, '') || '/api') + '/auth/refresh';
          const res = await axios.post<ApiResponse<{ token: string; refreshToken: string }>>(refreshEndpoint, {
            refreshToken,
          });
          const newToken = res.data.data.token;
          const newRefreshToken = res.data.data.refreshToken;
          localStorage.setItem('token', newToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        } catch {
          clearAuthAndRedirect();
        }
      } else {
        clearAuthAndRedirect();
      }
    }
    return Promise.reject(error);
  }
);

function clearAuthAndRedirect() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  localStorage.removeItem('memberId');
  localStorage.removeItem('memberCode');
  if (!window.location.pathname.includes('/login')) {
    window.location.href = '/login?session=expired';
  }
}

export default api;
