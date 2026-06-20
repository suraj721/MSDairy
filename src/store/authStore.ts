import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Address } from '../types';
import { authApi } from '../services/api';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithData: (user: User, token: string) => void;
  logout: () => Promise<void>;
  setOnboarded: () => void;
  updateUser: (updates: Partial<User>) => void;
  addAddress: (address: Address) => void;
  setDefaultAddress: (addressId: string) => void;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isOnboarded: false,
  isLoading: false,

  restoreSession: async () => {
    try {
      const token = await AsyncStorage.getItem('ms_token');
      const userStr = await AsyncStorage.getItem('ms_user');
      if (token && userStr) {
        const user = JSON.parse(userStr);
        set({ user, token, isAuthenticated: true });
      }
    } catch {}
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const { data } = await authApi.login(email, password);
      await AsyncStorage.setItem('ms_token', data.token);
      await AsyncStorage.setItem('ms_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, isAuthenticated: true });
    } finally {
      set({ isLoading: false });
    }
  },

  loginWithData: (user, token) => {
    AsyncStorage.setItem('ms_token', token);
    AsyncStorage.setItem('ms_user', JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
  },

  logout: async () => {
    await AsyncStorage.removeItem('ms_token');
    await AsyncStorage.removeItem('ms_user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  setOnboarded: () => {
    AsyncStorage.setItem('ms_onboarded', 'true');
    set({ isOnboarded: true });
  },

  updateUser: (updates) =>
    set(state => ({
      user: state.user ? { ...state.user, ...updates } : state.user,
    })),

  addAddress: (address) =>
    set(state => ({
      user: state.user
        ? { ...state.user, addresses: [...(state.user.addresses || []), address] }
        : state.user,
    })),

  setDefaultAddress: (addressId) =>
    set(state => ({
      user: state.user
        ? {
            ...state.user,
            addresses: (state.user.addresses || []).map(a => ({
              ...a,
              isDefault: a.id === addressId,
            })),
          }
        : state.user,
    })),
}));

export { };
