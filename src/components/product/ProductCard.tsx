// src/components/product/ProductCard.tsx

"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Plus, Store as StoreIcon, Check } from "lucide-react";
import { LuxeImage } from "@/components/ui/LuxeImage";
import { PriceBlock } from "@/components/product/PriceBlock";
import { RatingStars } from "@/components/product/RatingStars";
import { getStockStatus, getStockLabel } from "@/lib/format";
import { useCartStore } from "@/store/cartStore";
import type { Product, ProductVariant } from "@/types";
import { clsx } from "clsx";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);

  const primaryImage = useMemo(() => {
    const images = product.images ?? [];
    const primary = images.find((img) => img.is_primary);
    if (primary?.image_url) return primary.image_url;
    if (images[0]?.image_url) return images[0].image_url;

    const v = (product.variants ?? [])[0];
    const vImages = v?.product?.images ?? [];
    const vPrimary = vImages.find((img) => img.is_primary) ?? vImages[0];
    return vPrimary?.image_url ?? null;
  }, [product.images, product.variants]);

  const activeVariants = useMemo(
    () => (product.variants ?? []).filter((v) => v.is_active),
    [product.variants]
  );

  const lowestVariant: ProductVariant | undefined = useMemo(() => {
    if (activeVariants.length === 0) return undefined;
    const inStock = activeVariants.filter((v) => v.stock > 0);
    const pool = inStock.length > 0 ? inStock : activeVariants;
    return [...pool].sort((a, b) => a.price - b.price)[0];
  }, [activeVariants]);

  const price = product.min_price ?? lowestVariant?.price ?? 0;
  const oldPrice = product.min_old_price ?? lowestVariant?.old_price ?? null;

  const totalStock =
    product.total_stock ??
    activeVariants.reduce((sum, v) => sum + (v.stock ?? 0), 0);

  const stockStatus = getStockStatus(totalStock);
  const stockLabel = getStockLabel(totalStock);

  const inCart = lowestVariant
    ? cartItems.some((i) => i.variant_id === lowestVariant.id)
    : false;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!lowestVariant || lowestVariant.stock <= 0) return;

    addItem({
      variant_id: lowestVariant.id,
      product_id: product.id,
      product_slug: product.slug,
      name: product.name,
      image_url: primaryImage ?? "",
      store_id: lowestVariant.store_id,
      store_name: lowestVariant.store?.name ?? "",
      sku: lowestVariant.sku,
      size: lowestVariant.size,
      color: lowestVariant.color,
      density: lowestVariant.density,
      price: lowestVariant.price,
      old_price: lowestVariant.old_price,
      stock: lowestVariant.stock,
    });
  };

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group bg-white rounded-2xl border border-luxe-border hover:border-luxe-pink transition-colors p-2.5 flex flex-col"
    >
      {/* Image area */}
      <div className="relative aspect-square rounded-xl overflow-hidden bg-luxe-beige">
        {primaryImage ? (
          <LuxeImage
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            fallbackLabel={product.name}
          />
        ) : (
          <div className="absolute inset-0 luxe-shimmer" aria-hidden="true" />
        )}

        {stockStatus === "out" && (
          <span className="absolute inset-0 bg-black/45 flex items-center justify-center text-white text-xs font-bold">
            Out of Stock
          </span>
        )}

        {lowestVariant && lowestVariant.stock > 0 && (
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            className={clsx(
              "absolute bottom-2 right-2 h-8 w-8 rounded-full flex items-center justify-center shadow-md transition-colors",
              inCart
                ? "bg-luxe-green text-white"
                : "bg-white text-luxe-pink hover:bg-luxe-pink hover:text-white"
            )}
          >
            {inCart ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Name */}
      <h3 className="text-xs sm:text-sm font-semibold text-luxe-ink mt-2 line-clamp-2 min-h-[2.5rem]">
        {product.name}
      </h3>

      {/* Rating */}
      <div className="mt-1">
        <RatingStars rating={product.rating} reviewCount={product.review_count} />
      </div>

      {/* Price */}
      <div className="mt-1.5">
        <PriceBlock price={price} oldPrice={oldPrice} size="sm" />
      </div>

      {/* Store + Stock */}
      <div className="mt-1.5 flex items-center justify-between gap-1 text-[11px]">
        {lowestVariant?.store?.name ? (
          <span className="flex items-center gap-1 text-luxe-muted truncate">
            <StoreIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{lowestVariant.store.name}</span>
          </span>
        ) : (
          <span />
        )}

        <span
          className={clsx(
            "font-medium shrink-0",
            stockStatus === "out"
              ? "text-luxe-red"
              : stockStatus === "low"
              ? "text-orange-600"
              : "text-luxe-green"
          )}
        >
          {stockLabel}
        </span>
      </div>
    </Link>
  );
}