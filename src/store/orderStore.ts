import { create } from 'zustand';
import { Order, CartItem, Address } from '../types';
import { ordersApi } from '../services/api';

interface OrderStore {
  orders: Order[];
  isLoading: boolean;
  fetchOrders: () => Promise<void>;
  addOrder: (items: CartItem[], address: Address, paymentMethod: string, discount: number, deliveryFee: number) => Promise<Order>;
  getOrderById: (id: string) => Order | undefined;
}

export const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [],
  isLoading: false,

  fetchOrders: async () => {
    set({ isLoading: true });
    try {
      const { data } = await ordersApi.list();
      set({ orders: data });
    } catch {
      // fall through — keep local orders if offline
    } finally {
      set({ isLoading: false });
    }
  },

  addOrder: async (items, address, paymentMethod, discount, deliveryFee) => {
    const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const totalAmount = subtotal + deliveryFee - discount;

    const payload = {
      items: items.map(i => ({
        productId: i.product.id,
        productName: i.product.name,
        price: i.product.price,
        quantity: i.quantity,
      })),
      deliveryAddress: {
        fullName: address.fullName,
        phone: address.phone,
        line1: address.line1,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      },
      paymentMethod,
      subtotal,
      deliveryFee,
      discount,
      totalAmount,
    };

    try {
      const { data } = await ordersApi.create(payload);
      const order: Order = {
        id: data.id,
        items,
        totalAmount: data.totalAmount,
        deliveryFee,
        discount,
        status: 'pending',
        createdAt: data.createdAt,
        deliveryAddress: address,
        paymentMethod,
        estimatedDelivery: '30-45 mins',
      };
      set(state => ({ orders: [order, ...state.orders] }));
      return order;
    } catch {
      // Fallback: create order locally if offline
      const order: Order = {
        id: `ORD${Date.now()}`,
        items,
        totalAmount,
        deliveryFee,
        discount,
        status: 'pending',
        createdAt: new Date().toISOString(),
        deliveryAddress: address,
        paymentMethod,
        estimatedDelivery: '30-45 mins',
      };
      set(state => ({ orders: [order, ...state.orders] }));
      return order;
    }
  },

  getOrderById: (id) => get().orders.find(o => o.id === id),
}));
