// Product Types
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  category: ProductCategory;
  subCategory?: string;
  unit: string;
  stock: number;
  rating: number;
  reviewCount: number;
  isFeatured?: boolean;
  isPopular?: boolean;
  discount?: number;
  tags?: string[];
  brand?: string;
  weight?: string;
  nutritionInfo?: NutritionInfo;
}

export type ProductCategory =
  | 'milk'
  | 'curd'
  | 'paneer'
  | 'ghee'
  | 'butter'
  | 'cheese'
  | 'dairy'
  | 'dog-food'
  | 'cat-food'
  | 'bird-food'
  | 'pet-food'
  | 'pet-accessories'
  | 'grooming-product';

export interface NutritionInfo {
  calories?: number;
  protein?: number;
  fat?: number;
  carbs?: number;
}

// Pet Types
export interface Pet {
  id: string;
  name: string;
  type: PetType;
  breed: string;
  age: string;
  gender: 'Male' | 'Female';
  image: string;
  images?: string[];
  description: string;
  vaccinated: boolean;
  neutered: boolean;
  adoptionFee: number;
  location: string;
  ownerName: string;
  ownerPhone: string;
  color: string;
  size?: 'Small' | 'Medium' | 'Large';
  goodWith?: string[];
}

export type PetType = 'dog' | 'cat' | 'bird' | 'other';

// Grooming Types
export interface GroomingService {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  image: string;
  category: 'dog' | 'cat' | 'all';
  includes: string[];
  rating: number;
  reviewCount: number;
}

export interface GroomingSlot {
  date: string;
  time: string;
  available: boolean;
}

export interface GroomingBooking {
  id: string;
  service: GroomingService;
  date: string;
  time: string;
  petName: string;
  petType: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  totalAmount: number;
  notes?: string;
}

// Vet Types
export interface Veterinarian {
  id: string;
  name: string;
  image: string;
  specialization: string;
  experience: string;
  rating: number;
  reviewCount: number;
  fee: number;
  availableDays: string[];
  availableSlots: string[];
  about: string;
  qualifications: string[];
  clinic: string;
}

export interface VetAppointment {
  id: string;
  vet: Veterinarian;
  date: string;
  time: string;
  petName: string;
  petType: string;
  reason: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  fee: number;
}

// Cart Types
export interface CartItem {
  product: Product;
  quantity: number;
}

// Order Types
export interface Order {
  id: string;
  items: CartItem[];
  totalAmount: number;
  deliveryFee: number;
  discount: number;
  status: OrderStatus;
  createdAt: string;
  deliveryAddress: Address;
  paymentMethod: string;
  estimatedDelivery?: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

// Address Types
export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  addresses: Address[];
  loyaltyPoints: number;
}

// Banner Types
export interface Banner {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  backgroundColor?: string;
}

// Category Types
export interface Category {
  id: string;
  name: string;
  icon: string;
  image: string;
  color: string;
  route: string;
}

// Navigation Types
export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  Login: undefined;
  Signup: undefined;
  Main: undefined;
  ProductList: { category?: string; title?: string };
  ProductDetail: { productId: string };
  Cart: undefined;
  Checkout: undefined;
  OrderSuccess: { orderId: string };
  Orders: undefined;
  OrderDetail: { orderId: string };
  Profile: undefined;
  EditProfile: undefined;
  Addresses: undefined;
  PetShop: { type?: PetType };
  PetAdoption: undefined;
  PetDetail: { petId: string };
  Grooming: undefined;
  GroomingBooking: { serviceId: string };
  GroomingConfirmation: { bookingId: string };
  VetList: undefined;
  VetDetail: { vetId: string };
  VetBooking: { vetId: string };
  Search: undefined;
  Notifications: undefined;
};
