"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getCategories, getProducts } from "@/lib/api";
import type { Category } from "@/types";
import { LuxeImage } from "@/components/ui/LuxeImage";
import { CategoryCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ImageOff, LayoutGrid } from "lucide-react";

export function CategoryGrid() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      const res = await getCategories();
      if (!mounted) return;

      if (res.error) {
        setError(res.error);
        setCategories([]);
      } else {
        const categoryRows = res.data ?? [];
        const categoriesWithoutImages = categoryRows.filter(
          (category) => !category.image_url
        );
        const productResults = await Promise.all(
          categoriesWithoutImages.map((category) =>
            getProducts({ categorySlug: category.slug, pageSize: 10 })
          )
        );
        if (!mounted) return;

        const fallbackImages = new Map<string, string>();
        let imageLoadFailed = false;
        productResults.forEach((productResult, index) => {
          if (productResult.error) {
            imageLoadFailed = true;
            return;
          }

          const image = (productResult.data ?? [])
            .flatMap((product) => product.images ?? [])
            .sort(
              (a, b) =>
                Number(b.is_primary) - Number(a.is_primary) ||
                a.sort_order - b.sort_order
            )
            .find((productImage) => productImage.image_url)?.image_url;

          if (image) {
            fallbackImages.set(categoriesWithoutImages[index].id, image);
          }
        });

        setCategories(
          categoryRows.map((category) => ({
            ...category,
            image_url:
              category.image_url || fallbackImages.get(category.id) || null,
          }))
        );
        setError(
          imageLoadFailed
            ? "Some category images are currently unavailable."
            : null
        );
      }
      setLoading(false);
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="w-full">
        <h2 className="font-script text-2xl sm:text-3xl text-luxe-pink mb-3">
          Shop by Category
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CategoryCardSkeleton key={i} />
          ))}
        </div>
      </section>
    );
  }

  if (categories.length === 0) {
    return (
      <section className="w-full">
        <h2 className="font-script text-2xl sm:text-3xl text-luxe-pink mb-3">
          Shop by Category
        </h2>
        <EmptyState
          icon={LayoutGrid}
          title="Categories coming soon"
          description={
            error
              ? "Categories are currently unavailable. Please check back shortly."
              : "No categories have been added yet."
          }
        />
      </section>
    );
  }

  return (
    <section className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-script text-2xl sm:text-3xl text-luxe-pink">
          Shop by Category
        </h2>
        <Link
          href="/category/all"
          className="text-xs font-semibold text-luxe-pink hover:underline"
        >
          See All
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="group bg-white rounded-2xl overflow-hidden border border-luxe-border hover:border-luxe-pink transition-colors"
          >
            <div className="relative aspect-[4/3] bg-luxe-beige">
              {cat.image_url ? (
                <LuxeImage
                  src={cat.image_url}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 16vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  fallbackLabel={cat.name}
                />
              ) : (
                <div
                  className="absolute inset-0 flex items-center justify-center bg-luxe-beige text-luxe-muted"
                  aria-label={`${cat.name} image unavailable`}
                >
                  <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="p-2">
              <p className="text-xs sm:text-sm font-bold text-luxe-ink truncate">
                {cat.name}
              </p>
            </div>
          </Link>
        ))}
      </div>
      {error && (
        <p className="mt-2 text-xs text-luxe-muted" role="status">
          {error}
        </p>
      )}
    </section>
  );
}