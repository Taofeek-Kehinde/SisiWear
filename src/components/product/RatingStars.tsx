// src/components/product/RatingStars.tsx

import React from "react";
import { Star } from "lucide-react";
import { clsx } from "clsx";

interface RatingStarsProps {
  rating: number;
  reviewCount: number;
  size?: "sm" | "md";
}

export function RatingStars({
  rating,
  reviewCount,
  size = "sm",
}: RatingStarsProps) {
  if (!reviewCount || reviewCount <= 0) {
    return (
      <span className="text-[11px] text-luxe-muted">No ratings yet</span>
    );
  }

  const rounded = Math.round(rating);
  const starSize = size === "sm" ? "h-3 w-3" : "h-4 w-4";

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={clsx(
              starSize,
              n <= rounded
                ? "text-luxe-gold fill-luxe-gold"
                : "text-luxe-border"
            )}
            aria-hidden="true"
          />
        ))}
      </div>
      <span
        className={clsx(
          "font-semibold text-luxe-ink",
          size === "sm" ? "text-[11px]" : "text-xs"
        )}
      >
        {rating.toFixed(1)}
      </span>
      <span
        className={clsx(
          "text-luxe-muted",
          size === "sm" ? "text-[11px]" : "text-xs"
        )}
      >
        ({reviewCount})
      </span>
    </div>
  );
}