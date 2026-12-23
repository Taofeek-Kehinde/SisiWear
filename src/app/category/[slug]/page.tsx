// src/app/category/[slug]/page.tsx

"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { PackageOpen, Loader2, Search } from "lucide-react";
import {
  getCategories,
  getSubcategories,
  getProducts,
  getMixedProducts,
} from "@/lib/api";
import type { Category, Product, Subcategory } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { clsx } from "clsx";

const PAGE_SIZE = 50;

export default function CategoryPage() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const slug = params?.slug ?? "all";
  const searchQuery = searchParams.get("search") ?? "";

  const [category, setCategory] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [activeSubSlug, setActiveSubSlug] = useState<string>("all");

  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load category + subcategories when slug changes
  useEffect(() => {
    let mounted = true;

    async function loadMeta() {
      if (slug === "all" || searchQuery) {
        setCategory(null);
        setSubcategories([]);
        return;
      }

      const catsRes = await getCategories();
      if (!mounted) return;

      const found = (catsRes.data ?? []).find((c) => c.slug === slug) ?? null;
      setCategory(found);

      if (found) {
        const subsRes = await getSubcategories(found.id);
        if (!mounted) return;
        setSubcategories(subsRes.data ?? []);
      } else {
        setSubcategories([]);
      }
    }

    loadMeta();
    return () => {
      mounted = false;
    };
  }, [slug, searchQuery]);

  // Reset subcategory chip when category changes
  useEffect(() => {
    setActiveSubSlug("all");
  }, [slug]);

  // Load products (live)
  const loadPage = useCallback(
    async (pageIndex: number, replace: boolean) => {
      if (replace) setLoading(true);
      else setLoadingMore(true);

      // Search or /category/all uses mixed/global feed
      if (slug === "all" || searchQuery) {
        const res = searchQuery
          ? await getProducts({
              search: searchQuery,
              page: pageIndex,
              pageSize: PAGE_SIZE,
            })
          : await getMixedProducts({ page: pageIndex, pageSize: PAGE_SIZE });

        if (res.error) {
          setError(res.error);
          if (replace) setProducts([]);
          setHasMore(false);
        } else {
          const rows = res.data ?? [];
          setError(null);
          setProducts((prev) => (replace ? rows : [...prev, ...rows]));
          setHasMore(rows.length === PAGE_SIZE);
        }
      } else {
        const res = await getProducts({
          categorySlug: slug,
          subcategorySlug:
            activeSubSlug === "all" ? undefined : activeSubSlug,
          page: pageIndex,
          pageSize: PAGE_SIZE,
        });

        if (res.error) {
          setError(res.error);
          if (replace) setProducts([]);
          setHasMore(false);
        } else {
          const rows = res.data ?? [];
          setError(null);
          setProducts((prev) => (replace ? rows : [...prev, ...rows]));
          setHasMore(rows.length === PAGE_SIZE);
        }
      }

      if (replace) setLoading(false);
      else setLoadingMore(false);
    },
    [slug, searchQuery, activeSubSlug]
  );

  useEffect(() => {
    setPage(0);
    loadPage(0, true);
  }, [loadPage]);

  const handleLoadMore = () => {
    const next = page + 1;
    setPage(next);
    loadPage(next, false);
  };

  const heading = searchQuery
    ? `Search: "${searchQuery}"`
    : slug === "all"
    ? "All Products"
    : category?.name ?? "Category";

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 pb-16">
      {/* Breadcrumb */}
      <div className="text-[11px] text-luxe-muted mb-2">
        <Link href="/" className="hover:text-luxe-pink">
          Home
        </Link>{" "}
        / <span className="text-luxe-ink font-semibold">{heading}</span>
      </div>

      <div className="flex items-center justify-between gap-2 mb-4">
        <h1 className="font-script text-2xl sm:text-3xl text-luxe-pink">
          {heading}
        </h1>
        {searchQuery ? (
          <span className="inline-flex items-center gap-1 text-xs text-luxe-muted">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search results</span>
          </span>
        ) : null}
      </div>

      {/* Filter chips (only when inside a real category and not searching) */}
      {!searchQuery && slug !== "all" && subcategories.length > 0 ? (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
          <button
            type="button"
            onClick={() => setActiveSubSlug("all")}
            className={clsx(
              "px-3 py-1.5 rounded-full text-xs font-semibold border shrink-0 transition-colors",
              activeSubSlug === "all"
                ? "bg-luxe-pink text-white border-luxe-pink"
                : "bg-white text-luxe-ink border-luxe-border hover:border-luxe-pink"
            )}
          >
            All
          </button>

          {subcategories.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setActiveSubSlug(sub.slug)}
              className={clsx(
                "px-3 py-1.5 rounded-full text-xs font-semibold border shrink-0 transition-colors",
                activeSubSlug === sub.slug
                  ? "bg-luxe-pink text-white border-luxe-pink"
                  : "bg-white text-luxe-ink border-luxe-border hover:border-luxe-pink"
              )}
            >
              {sub.name}
            </button>
          ))}
        </div>
      ) : null}

      {/* Products */}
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
              : searchQuery
              ? `No products matched "${searchQuery}".`
              : "No products in this category yet."
          }
          action={
            searchQuery ? (
              <Link href="/category/all">
                <Button variant="outline">Browse All Products</Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {hasMore ? (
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
          ) : null}
        </>
      )}
    </div>
  );
}