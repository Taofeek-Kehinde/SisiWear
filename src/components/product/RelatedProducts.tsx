// src/components/product/RelatedProducts.tsx

"use client";

import React, { useEffect, useState } from "react";
import { getRelatedProducts } from "@/lib/api";
import type { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";

interface RelatedProductsProps {
  product: Product;
}

export function RelatedProducts({ product }: RelatedProductsProps) {
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      const res = await getRelatedProducts(product, 8);
      if (!mounted) return;
      setRelated(res.data ?? []);
      setLoading(false);
    }

    load();
    return () => {
      mounted = false;
    };
  }, [product]);

  if (!loading && related.length === 0) return null;

  return (
    <section className="w-full mt-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-script text-2xl text-luxe-pink">
          You May Also Like
        </h2>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      )}
    </section>
  );
}