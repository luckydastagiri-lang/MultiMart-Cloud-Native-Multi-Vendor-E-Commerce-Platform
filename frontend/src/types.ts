/**
 * Strong Type Definitions for MultiMart Multi-Vendor Marketplace System.
 */

export enum UserRole {
  ADMIN = "ADMIN",
  VENDOR = "VENDOR",
  CUSTOMER = "CUSTOMER"
}

export enum OrderStatus {
  PENDING = "Pending",
  CONFIRMED = "Confirmed",
  SHIPPED = "Shipped",
  DELIVERED = "Delivered"
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isBlocked: boolean;
  password?: string;
  storeId?: string; // If role is VENDOR and they created a store
  mobile?: string; // Contact mobile number
}

export interface VendorStore {
  id: string;
  userId: string;
  storeName: string;
  storeDescription: string;
  isApproved: boolean;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface Product {
  id: string;
  vendorId: string;
  storeName: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subcategory?: string;
  imageUrl: string;
  ratingValue: number; // Average rating (e.g. 4.5)
  ratingCount: number; // Number of ratings (e.g. 12)
  variants?: ProductVariant[]; // Structured size/color variants
  images?: string[]; // Multiple product images
  sizes?: string[]; // Product sizes directly configurable
}

export interface ProductVariant {
  id: string;
  productId: string;
  size: string; // XS, S, M, L, XL, XXL or Footwear numbers, or GB specs
  color: string; // Color name
  stock: number;
  price?: number; // Optional customized price
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
  vendorId: string;
  selectedSize?: string;
  selectedColor?: string;
}

export interface Cart {
  userId: string;
  items: CartItem[];
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  vendorId: string;
  selectedSize?: string;
  selectedColor?: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number; // 1-5 stars
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string; // "ALL" or specific user id
  message: string;
  read: boolean;
  createdAt: string;
}
