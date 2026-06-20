import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Use your machine's local IP when testing on a physical device
// For Expo web/simulator localhost works fine
export const API_BASE = 'http://192.168.80.119:3001/api';

const api = axios.create({ baseURL: API_BASE, timeout: 10000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('ms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    if (err.response?.status === 401) {
      await AsyncStorage.removeItem('ms_token');
      await AsyncStorage.removeItem('ms_user');
    }
    return Promise.reject(err);
  }
);

export default api;

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (name: string, email: string, phone: string, password: string) =>
    api.post('/auth/register', { name, email, phone, password }),
  me: () => api.get('/auth/me'),
};

export const productsApi = {
  list: (params?: Record<string, string>) =>
    api.get('/products', { params }),
  get: (id: string) => api.get(`/products/${id}`),
};

export const ordersApi = {
  list: () => api.get('/orders'),
  get: (id: string) => api.get(`/orders/${id}`),
  create: (data: unknown) => api.post('/orders', data),
  updateStatus: (id: string, status: string) =>
    api.patch(`/orders/${id}/status`, { status }),
};

export const petsApi = {
  list: (params?: Record<string, string>) =>
    api.get('/pets', { params }),
  get: (id: string) => api.get(`/pets/${id}`),
};

export const groomingApi = {
  services: () => api.get('/grooming/services'),
  bookings: () => api.get('/grooming/bookings'),
  book: (data: unknown) => api.post('/grooming/bookings', data),
};

export const vetsApi = {
  list: () => api.get('/vets'),
  get: (id: string) => api.get(`/vets/${id}`),
  myAppointments: () => api.get('/vets/appointments/mine'),
  book: (data: unknown) => api.post('/vets/appointments', data),
};

export const categoriesApi = {
  list: () => api.get('/categories'),
};

export const usersApi = {
  updateProfile: (data: { name: string; phone: string; addresses?: any[] }) =>
    api.put('/users/me', data),
};
