// src/components/product/PriceBlock.tsx

import React from "react";
import { formatNaira, calculateDiscount, hasValidOldPrice } from "@/lib/format";
import { clsx } from "clsx";

interface PriceBlockProps {
  price: number;
  oldPrice?: number | null;
  size?: "sm" | "md" | "lg";
}

export function PriceBlock({
  price,
  oldPrice = null,
  size = "sm",
}: PriceBlockProps) {
  const showOld = hasValidOldPrice(price, oldPrice);
  const discount = calculateDiscount(price, oldPrice);

  const currentSize =
    size === "lg"
      ? "text-2xl sm:text-3xl"
      : size === "md"
      ? "text-lg"
      : "text-base sm:text-lg";

  const oldSize =
    size === "lg" ? "text-sm" : "text-xs";

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={clsx("font-extrabold text-luxe-ink", currentSize)}>
        {formatNaira(price)}
      </span>

      {showOld && oldPrice ? (
        <>
          <del className={clsx("text-luxe-muted", oldSize)}>
            {formatNaira(oldPrice)}
          </del>
          {discount > 0 ? (
            <span className="text-[11px] font-bold text-luxe-pink bg-luxe-pink-soft px-1.5 py-0.5 rounded">
              -{discount}%
            </span>
          ) : null}
        </>
      ) : null}
    </div>
  );
}