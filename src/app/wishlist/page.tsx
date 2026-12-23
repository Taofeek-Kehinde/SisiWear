// src/app/wishlist/page.tsx

"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import type { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { AuthModal } from "@/components/auth/AuthModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";

export default function WishlistPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = useCallback(async (uid: string) => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("wishlist")
      .select(
        `
        id, product_id, created_at,
        product:products(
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
        )
      `
      )
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (error || !data) {
      setItems([]);
      setLoading(false);
      return;
    }

    const list: Product[] = [];
    for (const row of data as unknown as Array<{ product: Product | null }>) {
      if (row.product && row.product.is_active) {
        list.push(row.product);
      }
    }
    setItems(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setCheckingAuth(false);
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      setCheckingAuth(false);
      if (uid) {
        loadWishlist(uid);
      } else {
        setLoading(false);
      }
    });
  }, [loadWishlist]);

  const handleRemove = async (productId: string) => {
    if (!userId) return;
    const supabase = getSupabase();
    if (!supabase) return;

    await supabase
      .from("wishlist")
      .delete()
      .eq("user_id", userId)
      .eq("product_id", productId);

    setItems((prev) => prev.filter((p) => p.id !== productId));
  };

  if (checkingAuth || loading) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6">
        <div className="h-8 w-40 luxe-shimmer rounded mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="max-w-xl mx-auto px-3 sm:px-4 py-10">
        <EmptyState
          icon={Heart}
          title="Login to save your wishlist"
          description="Create an account or sign in to keep your favourite items across devices."
          action={<Button onClick={() => setAuthOpen(true)}>Login / Sign Up</Button>}
        />
        <AuthModal
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          onSuccess={() => {
            setAuthOpen(false);
            const supabase = getSupabase();
            supabase?.auth.getSession().then(({ data: { session } }) => {
              const uid = session?.user?.id ?? null;
              setUserId(uid);
              if (uid) {
                setLoading(true);
                loadWishlist(uid);
              }
            });
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6 pb-16">
      <h1 className="font-script text-3xl text-luxe-pink mb-4">My Wishlist</h1>

      {items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart on any product to save it here."
          action={
            <Link href="/category/all">
              <Button>Browse Products</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {items.map((product) => (
            <div key={product.id} className="relative">
              <ProductCard product={product} />
              <button
                type="button"
                onClick={() => handleRemove(product.id)}
                aria-label={`Remove ${product.name} from wishlist`}
                className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/90 border border-luxe-border text-luxe-red hover:bg-luxe-pink-soft flex items-center justify-center shadow-sm"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}