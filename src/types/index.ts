// src/types/index.ts

export type UUID = string;

export type CategorySlug =
  | "hair"
  | "underwear"
  | "shoes"
  | "bags"
  | "eyelashes"
  | "makeup"
  | "nails"
  | "skincare"
  | "perfume"
  | "hair-care-tools"
  | "accessories";

export interface Category {
  id: UUID;
  name: string;
  slug: CategorySlug | string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}


export interface Subcategory {
  id: UUID;
  category_id: UUID;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Store {
  id: UUID;
  name: string;
  slug: string;
  logo_url: string | null;
  is_verified: boolean;
  is_active: boolean;
}

export interface ProductImage {
  id: UUID;
  product_id: UUID;
  image_url: string; // Cloudinary URL only
  sort_order: number;
  is_primary: boolean;
}

export interface ProductVariant {
  id: UUID;
  product_id: UUID;
  store_id: UUID;
  store?: Store | null;
  product?: Product | null; // populated in nested queries like flash sales

  sku: string;
  size: string | null;
  color: string | null;
  density: string | null;

  price: number;
  old_price: number | null;

  stock: number;
  low_stock_alert: number;
  is_active: boolean;
}

export interface Product {
  id: UUID;
  name: string;
  slug: string;
  category_id: UUID;
  subcategory_id: UUID | null;
  category?: Category | null;
  subcategory?: Subcategory | null;

  description: string | null;
  specifications: Record<string, string> | null;

  rating: number;        // real average from reviews, 0 if none
  review_count: number;  // real count from reviews

  is_active: boolean;
  created_at: string;

  images?: ProductImage[];
  variants?: ProductVariant[];

  // Derived on frontend from active variants
  min_price?: number;
  min_old_price?: number | null;
  total_stock?: number;
}

export interface Review {
  id: UUID;
  product_id: UUID;
  user_id: UUID;
  rating: number; // 1-5
  comment: string | null;
  is_verified_purchase: boolean;
  created_at: string;
  user_name?: string | null;
}

export interface FlashSale {
  id: UUID;
  variant_id: UUID;
  discount_price: number;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  variant?: ProductVariant;
}

export interface PromoBanner {
  id: UUID;
  title: string;
  subtitle: string | null;
  description: string | null;
  image_url: string | null;
  cta_label: string | null;
  cta_href: string | null;
  sort_order: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
}

export interface CartItem {
  variant_id: UUID;
  product_id: UUID;
  product_slug: string;
  name: string;
  image_url: string;
  store_id: UUID;
  store_name: string;
  sku: string;
  size: string | null;
  color: string | null;
  density: string | null;
  price: number;
  old_price: number | null;
  qty: number;
  stock: number;
}

export interface WishlistItem {
  id: UUID;
  product_id: UUID;
  created_at: string;
  product?: Product;
}

export interface OrderItem {
  id: UUID;
  order_id: UUID;
  variant_id: UUID;
  product_name: string;
  store_name: string;
  sku: string;
  size: string | null;
  color: string | null;
  unit_price: number;
  old_price: number | null;
  qty: number;
  line_total: number;
}

export interface Order {
  id: UUID;
  order_reference: string;
  user_id: UUID | null;
  guest_token: string | null;
  full_name: string;
  phone: string;
  address: string;
  state: string;
  delivery_method: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  payment_method: "pay_on_delivery" | "paystack" | "flutterwave";
  payment_status: "pending" | "paid" | "failed" | "refunded";
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  created_at: string;
  items?: OrderItem[];
}

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}