// src/lib/api.ts

import { getSupabase } from "./supabase";
import { DEFAULT_PAGE_SIZE } from "./constants";
import type {
  ApiResult,
  Category,
  FlashSale,
  Product,
  ProductVariant,
  PromoBanner,
  Review,
  Subcategory,
} from "@/types";

export async function getActiveBanners(): Promise<ApiResult<PromoBanner[]>> {
  const supabase = getSupabase();
  if (!supabase) return errResult("Database not configured");

  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("promo_banners")
    .select(
      "id, title, subtitle, description, image_url, cta_label, cta_href, sort_order, is_active, starts_at, ends_at"
    )
    .eq("is_active", true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`ends_at.is.null,ends_at.gte.${now}`)
    .order("sort_order", { ascending: true });

  if (error) return errResult(error.message);
  return { data: (data as PromoBanner[]) ?? [], error: null };
}

/**
 * Helper to wrap errors consistently.
 */
function errResult<T>(message: string): ApiResult<T> {
  return { data: null, error: message };
}

/**
 * Fetch all active categories in display order.
 */
export async function getCategories(): Promise<ApiResult<Category[]>> {
  const supabase = getSupabase();
  if (!supabase) return errResult("Database not configured");

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, image_url, sort_order, is_active")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) return errResult(error.message);
  return { data: (data as Category[]) ?? [], error: null };
}

/**
 * Fetch subcategories for a given category id.
 */
export async function getSubcategories(
  categoryId: string
): Promise<ApiResult<Subcategory[]>> {
  const supabase = getSupabase();
  if (!supabase) return errResult("Database not configured");

  const { data, error } = await supabase
    .from("subcategories")
    .select("id, category_id, name, slug, image_url, sort_order, is_active")
    .eq("category_id", categoryId)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) return errResult(error.message);
  return { data: (data as Subcategory[]) ?? [], error: null };
}

/**
 * Paginated product feed with optional category / subcategory filter and search.
 * Designed for 10,000+ products: fetches 20 at a time.
 */
export async function getProducts(params: {
  categorySlug?: string;
  subcategorySlug?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<ApiResult<Product[]>> {
  const supabase = getSupabase();
  if (!supabase) return errResult("Database not configured");

  const page = params.page ?? 0;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;

  let query = supabase
    .from("products")
    .select(
      `
      id, name, slug, category_id, subcategory_id, description, specifications,
      rating, review_count, is_active, created_at,
      category:categories(id, name, slug, image_url, sort_order, is_active),
      subcategory:subcategories(id, category_id, name, slug, image_url, sort_order, is_active),
      images:product_images(id, product_id, image_url, sort_order, is_primary),
      variants:product_variants(
        id, product_id, store_id, sku, size, color, density,
        price, old_price, stock, low_stock_alert, is_active,
        store:stores(id, name, slug, logo_url, is_verified, is_active)
      )
    `
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .range(page * pageSize, (page + 1) * pageSize - 1);

  if (params.subcategorySlug) {
    query = query.eq("subcategory.slug", params.subcategorySlug);
  }

  if (params.search) {
    query = query.ilike("name", `%${params.search}%`);
  }

  if (params.categorySlug) {
    // Filter by category slug via nested relation
    query = query.eq("category.slug", params.categorySlug);
  }

  const { data, error } = await query;
  if (error) return errResult(error.message);

  const products = ((data as unknown as Product[]) ?? []).map(enrichProductPricing);
  return { data: products, error: null };
}

/**
 * Fetch a single product by slug with full details: images, variants, stores, category.
 */
export async function getProductBySlug(
  slug: string
): Promise<ApiResult<Product>> {
  const supabase = getSupabase();
  if (!supabase) return errResult("Database not configured");

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id, name, slug, category_id, subcategory_id, description, specifications,
      rating, review_count, is_active, created_at,
      category:categories(id, name, slug, image_url, sort_order, is_active),
      subcategory:subcategories(id, category_id, name, slug, image_url, sort_order, is_active),
      images:product_images(id, product_id, image_url, sort_order, is_primary),
      variants:product_variants(
        id, product_id, store_id, sku, size, color, density,
        price, old_price, stock, low_stock_alert, is_active,
        store:stores(id, name, slug, logo_url, is_verified, is_active)
      )
    `
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) return errResult(error.message);
  if (!data) return errResult("Product not found");

  const product = enrichProductPricing(data as unknown as Product);
  return { data: product, error: null };
}

/**
 * Fetch active flash sales with their variant + product.
 */
export async function getFlashSales(): Promise<ApiResult<FlashSale[]>> {
  const supabase = getSupabase();
  if (!supabase) return errResult("Database not configured");

  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("flash_sales")
    .select(
      `
      id, variant_id, discount_price, starts_at, ends_at, is_active,
      variant:product_variants(
        id, product_id, store_id, sku, size, color, density,
        price, old_price, stock, low_stock_alert, is_active,
        product:products(
          id, name, slug, rating, review_count,
          images:product_images(id, product_id, image_url, sort_order, is_primary)
        )
      )
    `
    )
    .eq("is_active", true)
    .lte("starts_at", now)
    .gte("ends_at", now)
    .order("ends_at", { ascending: true });

  if (error) return errResult(error.message);
  return { data: (data as unknown as FlashSale[]) ?? [], error: null };
}

/**
 * Deterministic daily seed (changes once per day).
 * Example: "2026-04-19"
 */
function getDailySeed(): number {
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Mixed homepage feed:
 * - Page 0: 10 newest products + 40 mixed (daily stable shuffle)
 * - Page > 0: 50 mixed (daily stable shuffle), avoiding already-shown newest IDs
 * No hardcoded products.
 */
export async function getMixedProducts(params: {
  page?: number;
  pageSize?: number;
}): Promise<ApiResult<Product[]>> {
  const supabase = getSupabase();
  if (!supabase) return errResult("Database not configured");

  const page = params.page ?? 0;
  const pageSize = params.pageSize ?? 50;
  const newestCount = 10;
  const mixedCount = Math.max(pageSize - newestCount, 0);

  const selectQuery = `
    id, name, slug, category_id, subcategory_id, description, specifications,
    rating, review_count, is_active, created_at,
    category:categories(id, name, slug, image_url, sort_order, is_active),
    subcategory:subcategories(id, category_id, name, slug, image_url, sort_order, is_active),
    images:product_images(id, product_id, image_url, sort_order, is_primary),
    variants:product_variants(
      id, product_id, store_id, sku, size, color, density,
      price, old_price, stock, low_stock_alert, is_active,
      store:stores(id, name, slug, logo_url, is_verified, is_active)
    )
  `;

  // Page 0: Top 10 newest
  if (page === 0) {
    const { data: newest, error: newestErr } = await supabase
      .from("products")
      .select(selectQuery)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(newestCount);

    if (newestErr) return errResult(newestErr.message);

    const newestProducts = ((newest as unknown as Product[]) ?? []).map(
      enrichProductPricing
    );
    const excludeIds = newestProducts.map((p) => p.id);

    // Fetch pool for mixed selection (up to 200 to shuffle safely for 40 slots)
    let mixedQuery = supabase
      .from("products")
      .select(selectQuery)
      .eq("is_active", true)
      .limit(200);

    if (excludeIds.length > 0) {
      mixedQuery = mixedQuery.not("id", "in", `(${excludeIds.join(",")})`);
    }

    const { data: pool, error: poolErr } = await mixedQuery;
    if (poolErr) return errResult(poolErr.message);

    const poolProducts = ((pool as unknown as Product[]) ?? []).map(
      enrichProductPricing
    );

    const shuffled = stableShuffle(poolProducts, getDailySeed());
    const mixed = shuffled.slice(0, mixedCount);

    return { data: [...newestProducts, ...mixed], error: null };
  }

  // Page > 0: Skip the first page's newest + mixed, then fetch next mixed 50
  const offset = page * pageSize;

  // Fetch enough pool to cover offset + pageSize for stable daily shuffle
  const poolLimit = Math.min(offset + pageSize + 100, 500);
  const { data: pool, error: poolErr } = await supabase
    .from("products")
    .select(selectQuery)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(poolLimit);

  if (poolErr) return errResult(poolErr.message);

  const poolProducts = ((pool as unknown as Product[]) ?? []).map(
    enrichProductPricing
  );
  const shuffled = stableShuffle(poolProducts, getDailySeed());
  const sliced = shuffled.slice(offset, offset + pageSize);

  return { data: sliced, error: null };
}

/**
 * Deterministic shuffle so the order stays stable for the day.
 */
function stableShuffle<T>(array: T[], seed: number): T[] {
  const result = [...array];
  let s = seed || 1;
  for (let i = result.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Fetch reviews for a product, newest first.
 */
export async function getProductReviews(
  productId: string
): Promise<ApiResult<Review[]>> {
  const supabase = getSupabase();
  if (!supabase) return errResult("Database not configured");

  const { data, error } = await supabase
    .from("reviews")
    .select("id, product_id, user_id, rating, comment, is_verified_purchase, created_at, user_name")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (error) return errResult(error.message);
  return { data: (data as Review[]) ?? [], error: null };
}

/**
 * Fetch related products: same subcategory first, then same category,
 * excluding the current product.
 */
export async function getRelatedProducts(
  product: Product,
  limit: number = 8
): Promise<ApiResult<Product[]>> {
  const supabase = getSupabase();
  if (!supabase) return errResult("Database not configured");

  let query = supabase
    .from("products")
    .select(
      `
      id, name, slug, category_id, subcategory_id, description, specifications,
      rating, review_count, is_active, created_at,
      category:categories(id, name, slug, image_url, sort_order, is_active),
      subcategory:subcategories(id, category_id, name, slug, image_url, sort_order, is_active),
      images:product_images(id, product_id, image_url, sort_order, is_primary),
      variants:product_variants(
        id, product_id, store_id, sku, size, color, density,
        price, old_price, stock, low_stock_alert, is_active,
        store:stores(id, name, slug, logo_url, is_verified, is_active)
      )
    `
    )
    .eq("is_active", true)
    .neq("id", product.id)
    .limit(limit)
    .order("rating", { ascending: false });

  if (product.subcategory_id) {
    query = query.eq("subcategory_id", product.subcategory_id);
  } else {
    query = query.eq("category_id", product.category_id);
  }

  const { data, error } = await query;
  if (error) return errResult(error.message);

  const products = ((data as unknown as Product[]) ?? []).map(enrichProductPricing);
  return { data: products, error: null };
}

/**
 * Compute card-level pricing from active variants.
 * Lowest active variant price is shown on cards; old_price corresponds to that variant.
 */
export function enrichProductPricing(product: Product): Product {
  const activeVariants = (product.variants ?? []).filter((v) => v.is_active);
  const sorted = [...activeVariants].sort((a, b) => a.price - b.price);
  const lowest = sorted[0] as ProductVariant | undefined;

  const totalStock = activeVariants.reduce((sum, v) => sum + (v.stock ?? 0), 0);

  return {
    ...product,
    min_price: lowest?.price ?? 0,
    min_old_price: lowest?.old_price ?? null,
    total_stock: totalStock,
  };
}