// src/components/cart/CartItemRow.tsx

"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, Store as StoreIcon } from "lucide-react";
import { LuxeImage } from "@/components/ui/LuxeImage";
import { PriceBlock } from "@/components/product/PriceBlock";
import { useCartStore } from "@/store/cartStore";
import { getStockStatus } from "@/lib/format";
import type { CartItem } from "@/types";
import { clsx } from "clsx";

interface CartItemRowProps {
  item: CartItem;
}

export function CartItemRow({ item }: CartItemRowProps) {
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);

  const stockStatus = getStockStatus(item.stock);
  const isOut = stockStatus === "out";

  const variantText = [item.size, item.color, item.density]
    .filter(Boolean)
    .join(" / ");

  return (
    <div className="flex gap-3 bg-white border border-luxe-border rounded-2xl p-3">
      {/* Image */}
      <Link
        href={`/product/${item.product_slug}`}
        className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-xl overflow-hidden bg-luxe-beige shrink-0"
      >
        <LuxeImage
          src={item.image_url}
          alt={item.name}
          fill
          sizes="96px"
          className="object-cover"
          fallbackLabel={item.name}
        />
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/product/${item.product_slug}`}
          className="text-xs sm:text-sm font-semibold text-luxe-ink line-clamp-2 hover:text-luxe-pink"
        >
          {item.name}
        </Link>

        {variantText ? (
          <p className="text-[11px] text-luxe-muted mt-0.5">{variantText}</p>
        ) : null}

        {item.store_name ? (
          <p className="text-[11px] text-luxe-muted mt-0.5 flex items-center gap-1">
            <StoreIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.store_name}</span>
          </p>
        ) : null}

        <div className="mt-1.5">
          <PriceBlock price={item.price} oldPrice={item.old_price} size="sm" />
        </div>

        {/* Stock warning */}
        {isOut ? (
          <p className="text-[11px] font-semibold text-luxe-red mt-1">
            Out of Stock — please remove this item
          </p>
        ) : stockStatus === "low" ? (
          <p className="text-[11px] font-semibold text-orange-600 mt-1">
            Few units left ({item.stock})
          </p>
        ) : null}

        {/* Controls */}
        <div className="flex items-center justify-between gap-2 mt-2">
          <button
            type="button"
            onClick={() => removeItem(item.variant_id)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-luxe-red hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>

          <div className="flex items-center border border-luxe-border rounded-lg overflow-hidden">
            <button
              type="button"
              disabled={item.qty <= 1}
              onClick={() => updateQty(item.variant_id, item.qty - 1)}
              aria-label="Decrease quantity"
              className={clsx(
                "h-7 w-7 flex items-center justify-center",
                item.qty <= 1
                  ? "text-luxe-muted/40 cursor-not-allowed"
                  : "text-luxe-ink hover:bg-luxe-pink-soft"
              )}
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="w-8 text-center text-xs font-bold text-luxe-ink">
              {item.qty}
            </span>
            <button
              type="button"
              disabled={isOut || item.qty >= item.stock}
              onClick={() => updateQty(item.variant_id, item.qty + 1)}
              aria-label="Increase quantity"
              className={clsx(
                "h-7 w-7 flex items-center justify-center",
                isOut || item.qty >= item.stock
                  ? "text-luxe-muted/40 cursor-not-allowed"
                  : "text-luxe-ink hover:bg-luxe-pink-soft"
              )}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}