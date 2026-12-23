// src/lib/format.ts

import { DEFAULT_LOW_STOCK_ALERT } from "./constants";

/**
 * Format a number as Nigerian Naira.
 * Example: 58500 -> "₦58,500"
 */
export function formatNaira(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "₦0";
  }
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace("NGN", "₦");
}

/**
 * Calculate discount percentage between old_price and price.
 * Returns 0 if old_price is missing, invalid, or not higher than price.
 * Example: old=90000, price=58500 -> 35
 */
export function calculateDiscount(
  price: number | null | undefined,
  oldPrice: number | null | undefined
): number {
  if (!price || !oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

/**
 * Whether the product should show a slashed old price.
 * Old price is preserved in the database and only rendered with <del> when valid.
 */
export function hasValidOldPrice(
  price: number | null | undefined,
  oldPrice: number | null | undefined
): boolean {
  return Boolean(price && oldPrice && oldPrice > price);
}

export type StockStatus = "out" | "low" | "in";

/**
 * Derive stock status from a variant's stock count.
 */
export function getStockStatus(
  stock: number | null | undefined,
  lowStockAlert: number = DEFAULT_LOW_STOCK_ALERT
): StockStatus {
  if (!stock || stock <= 0) return "out";
  if (stock <= lowStockAlert) return "low";
  return "in";
}

/**
 * Human-readable stock label for product cards and product pages.
 * Never fakes stock; uses the live number from the database.
 */
export function getStockLabel(
  stock: number | null | undefined,
  lowStockAlert: number = DEFAULT_LOW_STOCK_ALERT
): string {
  const status = getStockStatus(stock, lowStockAlert);
  if (status === "out") return "Out of Stock";
  if (status === "low") return `${stock} items left`;
  return `${stock} items in stock`;
}

/**
 * Format a phone number for wa.me links (234XXXXXXXXXX).
 * Accepts "08119825334" or "2348119825334".
 */
export function formatWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("234")) return digits;
  if (digits.startsWith("0")) return `234${digits.slice(1)}`;
  return `234${digits}`;
}

/**
 * Build a pre-filled WhatsApp chat URL with an optional message.
 */
export function buildWhatsAppUrl(phone: string, message?: string): string {
  const number = formatWhatsAppNumber(phone);
  const encoded = message ? encodeURIComponent(message) : "";
  return encoded
    ? `https://wa.me/${number}?text=${encoded}`
    : `https://wa.me/${number}`;
}

/**
 * Create a URL-friendly slug from a product or category name.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Format an ISO date to a readable date for orders/reviews.
 */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}