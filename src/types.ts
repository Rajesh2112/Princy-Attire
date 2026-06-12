export interface Product {
  id: string;
  name: string;
  price: number;
  category: 'Sarees' | 'Lehengas' | "Men's Couture" | 'Kurtas & Suits' | 'Jewelry' | 'Accessories';
  description: string;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  sizes: string[];
  fabric: string;
  care: string;
  details: string;
}

export interface CartItem {
  product: Product;
  selectedSize: string;
  quantity: number;
}

export interface Address {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface Order {
  id: string;
  date: string;
  status: 'Processing' | 'Dispached' | 'Shipped' | 'Out for Delivery' | 'Delivered';
  items: CartItem[];
  shippingAddress: Address;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
  trackingStep: number; // 1 to 4 Representing shipping progress
  paymentMaskedCard: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface UserProfile {
  username: string;
  fullName: string;
  email: string;
  phone?: string;
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  loyaltyPoints?: number;
}

