// src/components/home/ProductFeed.tsx

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { getMixedProducts } from "@/lib/api";
import type { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

const FEED_PAGE_SIZE = 20;

interface ProductFeedProps {
  title?: string;
}

export function ProductFeed({ title = "For You" }: ProductFeedProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      const res = await getMixedProducts({
        page: 0,
        pageSize: FEED_PAGE_SIZE,
      });
      if (!mounted) return;

      if (res.error) {
        setError(res.error);
        setProducts([]);
      } else {
        setError(null);
        setProducts(res.data ?? []);
      }
      setLoading(false);
    }

    loadProducts();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-script text-2xl sm:text-3xl text-luxe-pink">
          {title}
        </h2>
        <Link
          href="/category/all"
          className="text-xs font-semibold text-luxe-pink hover:underline"
        >
          See all products
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No products found"
          description={
            error
              ? "Products are currently unavailable. Please check back shortly."
              : "No products match your selection yet."
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}