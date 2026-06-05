import axios from 'axios';

/**
 * Get API base URL from environment variable
 * In development, uses relative path to leverage Next.js rewrites
 * Falls back to relative path if not set (uses Next.js proxy)
 */
const API_BASE_URL: string = process.env.NEXT_PUBLIC_API_URL || '';
const API_URL: string = API_BASE_URL ? `${API_BASE_URL}/api` : '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      // Önce accessToken'ı kontrol et, yoksa token'ı kullan (geriye dönük uyumluluk)
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    console.log('API İsteği:', config.method?.toUpperCase(), config.baseURL + config.url, config.data);
    return config;
  },
  (error) => {
    console.error('API İstek Hatası:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('API Yanıtı:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Yanıt Hatası:', error.response?.status, error.response?.data || error.message);
    if (error.response?.status === 401 || error.response?.status === 403) {
      if (typeof window !== 'undefined') {
        // Login sayfasındaysak sayfayı yenileme, hata mesajının gösterilmesine izin ver
        const isLoginPage = window.location.pathname === '/login' || window.location.pathname === '/register';
        
        if (!isLoginPage) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;








