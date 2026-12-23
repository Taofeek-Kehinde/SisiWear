// src/components/product/VariantSelector.tsx

"use client";

import React, { useMemo } from "react";
import { Store as StoreIcon } from "lucide-react";
import { PriceBlock } from "@/components/product/PriceBlock";
import { getStockStatus, getStockLabel } from "@/lib/format";
import { clsx } from "clsx";
import type { ProductVariant } from "@/types";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariantId: string | null;
  onSelect: (variant: ProductVariant) => void;
}

export function VariantSelector({
  variants,
  selectedVariantId,
  onSelect,
}: VariantSelectorProps) {
  const activeVariants = useMemo(
    () => variants.filter((v) => v.is_active),
    [variants]
  );

  if (activeVariants.length === 0) {
    return (
      <p className="text-xs text-luxe-muted">No variants available.</p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-luxe-ink">
        Select option / store
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {activeVariants.map((variant) => {
          const selected = variant.id === selectedVariantId;
          const stockStatus = getStockStatus(
            variant.stock,
            variant.low_stock_alert
          );
          const stockLabel = getStockLabel(
            variant.stock,
            variant.low_stock_alert
          );
          const isOut = stockStatus === "out";

          const labelParts = [
            variant.size,
            variant.color,
            variant.density,
          ].filter(Boolean);

          return (
            <button
              key={variant.id}
              type="button"
              disabled={isOut}
              onClick={() => onSelect(variant)}
              className={clsx(
                "text-left rounded-xl border p-2.5 transition-colors",
                selected
                  ? "border-luxe-pink bg-luxe-pink-soft"
                  : "border-luxe-border bg-white hover:border-luxe-pink",
                isOut && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-luxe-ink">
                  {labelParts.length > 0
                    ? labelParts.join(" / ")
                    : variant.sku}
                </span>
                <span
                  className={clsx(
                    "text-[10px] font-semibold",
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

              {variant.store?.name ? (
                <div className="flex items-center gap-1 mt-1 text-[11px] text-luxe-muted">
                  <StoreIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{variant.store.name}</span>
                </div>
              ) : null}

              <div className="mt-1.5">
                <PriceBlock
                  price={variant.price}
                  oldPrice={variant.old_price}
                  size="sm"
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}