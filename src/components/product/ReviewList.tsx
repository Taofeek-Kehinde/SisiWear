// src/components/product/ReviewList.tsx

"use client";

import React, { useEffect, useState } from "react";
import { BadgeCheck, MessageSquare } from "lucide-react";
import { getProductReviews } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { RatingStars } from "@/components/product/RatingStars";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Review } from "@/types";

interface ReviewListProps {
  productId: string;
  rating: number;
  reviewCount: number;
  refreshKey?: number;
}

export function ReviewList({
  productId,
  rating,
  reviewCount,
  refreshKey = 0,
}: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      const res = await getProductReviews(productId);
      if (!mounted) return;
      setReviews(res.data ?? []);
      setLoadError(Boolean(res.error));
      setLoading(false);
    }

    load();
    return () => {
      mounted = false;
    };
  }, [productId, refreshKey]);

  return (
    <section className="w-full mt-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-script text-2xl text-luxe-pink">
          Customer Reviews
        </h2>
        <RatingStars rating={rating} reviewCount={reviewCount} size="md" />
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ) : loadError ? (
        <p className="bg-white border border-luxe-border rounded-xl p-4 text-xs text-luxe-muted">
          Reviews could not be loaded. Please try again later.
        </p>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews yet"
          description="Be the first to share your experience with this product."
        />
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="bg-white border border-luxe-border rounded-xl p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-luxe-ink">
                    {review.user_name || "Verified Buyer"}
                  </span>
                  {review.is_verified_purchase ? (
                    <BadgeCheck
                      className="h-4 w-4 text-luxe-green"
                      aria-label="Verified purchase"
                    />
                  ) : null}
                </div>
                <span className="text-[11px] text-luxe-muted">
                  {formatDate(review.created_at)}
                </span>
              </div>

              <div className="mt-1">
                <RatingStars rating={review.rating} reviewCount={1} />
              </div>

              {review.comment ? (
                <p className="text-xs text-luxe-ink mt-2 leading-relaxed">
                  {review.comment}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}