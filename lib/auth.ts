import api from './api';

export interface User {
  id: string;
  email: string;
  role: 'MECHANIC' | 'CUSTOMER';
  customer?: {
    id: string;
    firstName: string;
    lastName: string;
    phone?: string;
  };
  mechanic?: {
    id: string;
    firstName: string;
    lastName: string;
    specialty?: string;
  };
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authService = {
  async register(data: {
    email: string;
    password: string;
    role: 'MECHANIC' | 'CUSTOMER';
    firstName: string;
    lastName: string;
    phone?: string;
    specialty?: string;
  }): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data);
    if (typeof window !== 'undefined') {
      const token = response.data.token || response.data.accessToken || response.data.jwt;
      const role = response.data.user?.role || response.data.role;
      if (token) {
        localStorage.setItem('accessToken', token);
        localStorage.setItem('token', token); // Geriye dönük uyumluluk
      }
      if (role) {
        localStorage.setItem('role', role.toUpperCase());
      }
    }
    return response.data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    if (typeof window !== 'undefined') {
      const token = response.data.token || response.data.accessToken || response.data.jwt;
      const role = response.data.user?.role || response.data.role;
      if (token) {
        localStorage.setItem('accessToken', token);
        localStorage.setItem('token', token); // Geriye dönük uyumluluk
      }
      if (role) {
        localStorage.setItem('role', role.toUpperCase());
      }
    }
    return response.data;
  },

  async getMe(): Promise<User> {
    const response = await api.get<User>('/auth/me');
    return response.data;
  },

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      window.location.href = '/login';
    }
  },

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('accessToken') || localStorage.getItem('token');
    }
    return null;
  },

  getRole(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('role');
    }
    return null;
  },
};








