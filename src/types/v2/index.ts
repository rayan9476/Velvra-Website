export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductImage {
  url: string;
  alt?: string;
  lqip?: string;
}

export interface Category {
  _id: string;
  title: string;
  slug: string;
  image?: string;
  lqip?: string;
  description?: string;
  productCount?: number;
}

export interface ProductCategoryRef {
  _id?: string;
  title: string;
  slug: string;
}

export interface Product {
  _id: string;
  sqlId: number | null;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  images: ProductImage[];
  category?: ProductCategoryRef | null;
  description?: string;
  sizes: string[];
  colors: ProductColor[];
  stock: number;
  featured?: boolean;
  bestSeller?: boolean;
}

export interface CartItem {
  key: string; // productId:size:color
  productId: number; // MySQL sqlId for backend API compatibility
  sanityId?: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  color: string; // hex or name
  colorName?: string;
  image: string;
  slug?: string;
  stock?: number;
}

export type PaymentMethodType = "card" | "jazzcash" | "cashondelivery";

export type DeliveryMethodType = "standard" | "express" | "pickup";

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image?: string;
}

export interface OrderShipping {
  contactPhone: string | null;
  name: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
}

export interface PlaceOrderShipping {
  contactPhone: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
}

export interface Order {
  id: number;
  order_number: string;
  total_price: number;
  tax: number;
  final_total: number;
  payment_method: PaymentMethodType;
  status: OrderStatus;
  created_at: string;
  items?: OrderItem[];
  shipping?: OrderShipping | null;
  deliveryMethod?: DeliveryMethodType | string | null;
  contact_phone?: string | null;
  shipping_name?: string | null;
  shipping_phone?: string | null;
  shipping_address?: string | null;
  shipping_city?: string | null;
  shipping_postal_code?: string | null;
  delivery_method?: string | null;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
}

export interface ShippingAddressData {
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  phone: string;
  postalCode?: string;
}

export interface ApiSuccessResponse<T> {
  message?: string;
  data?: T;
  [key: string]: unknown;
}
