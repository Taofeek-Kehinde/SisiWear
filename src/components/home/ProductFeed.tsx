// src/components/home/ProductFeed.tsx

"use client";

import React, { useEffect, useState, useCallback } from "react";
import { PackageOpen, Loader2 } from "lucide-react";
import { getMixedProducts } from "@/lib/api";
import type { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

const FEED_PAGE_SIZE = 50;

interface ProductFeedProps {
  title?: string;
}

export function ProductFeed({ title = "For You" }: ProductFeedProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPage = useCallback(async (pageIndex: number, replace: boolean) => {
    if (replace) setLoading(true);
    else setLoadingMore(true);

    const res = await getMixedProducts({
      page: pageIndex,
      pageSize: FEED_PAGE_SIZE,
    });

    if (res.error) {
      setError(res.error);
      if (replace) setProducts([]);
      setHasMore(false);
    } else {
      const rows = res.data ?? [];
      setError(null);
      setProducts((prev) => (replace ? rows : [...prev, ...rows]));
      setHasMore(rows.length === FEED_PAGE_SIZE);
    }

    if (replace) setLoading(false);
    else setLoadingMore(false);
  }, []);

  useEffect(() => {
    setPage(0);
    loadPage(0, true);
  }, [loadPage]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadPage(nextPage, false);
  };

  return (
    <section className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-script text-2xl sm:text-3xl text-luxe-pink">
          {title}
        </h2>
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

          {hasMore && (
            <div className="mt-6 flex justify-center">
              <Button
                variant="outline"
                onClick={handleLoadMore}
                loading={loadingMore}
                leftIcon={
                  loadingMore ? undefined : (
                    <Loader2 className="h-4 w-4" aria-hidden="true" />
                  )
                }
              >
                Load More
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}