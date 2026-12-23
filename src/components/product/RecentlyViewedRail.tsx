// src/components/product/RecentlyViewedRail.tsx

"use client";

import React, { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import type { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";

const RECENT_KEY = "luxe_recently_viewed";

export function trackRecentlyViewed(productId: string) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = [productId, ...list.filter((id) => id !== productId)].slice(0, 12);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function RecentlyViewedRail() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      const supabase = getSupabase();
      if (!supabase) {
        setLoading(false);
        return;
      }

      let ids: string[] = [];
      try {
        const raw = window.localStorage.getItem(RECENT_KEY);
        ids = raw ? JSON.parse(raw) : [];
      } catch {
        ids = [];
      }

      if (!ids.length) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select(
          `
          id, name, slug, category_id, subcategory_id, description, specifications,
          rating, review_count, is_active, created_at,
          images:product_images(id, product_id, image_url, sort_order, is_primary),
          variants:product_variants(
            id, product_id, store_id, sku, size, color, density,
            price, old_price, stock, low_stock_alert, is_active,
            store:stores(id, name, slug, logo_url, is_verified, is_active)
          )
        `
        )
        .in("id", ids)
        .eq("is_active", true);

      if (!mounted) return;

      if (!error && data) {
        // Preserve order of recently viewed
        const map = new Map<string, Product>();
        (data as unknown as Product[]).forEach((p) => map.set(p.id, p));
        const ordered = ids
          .map((id) => map.get(id))
          .filter(Boolean) as Product[];
        setProducts(ordered);
      }
      setLoading(false);
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  if (!loading && products.length === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="text-base font-bold text-luxe-ink mb-3">
        Recently Viewed
      </h2>
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}