// src/components/product/ReviewForm.tsx

"use client";

import React, { useEffect, useState } from "react";
import { Star, Send } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { clsx } from "clsx";

const REVIEW_SUBMITTED_MESSAGE = "Review submitted successfully.";

interface ReviewFormProps {
  productId: string;
  onSuccess?: () => void;
  onLoginRequired?: () => void;
}

export function ReviewForm({
  productId,
  onSuccess,
  onLoginRequired,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (message !== REVIEW_SUBMITTED_MESSAGE) return;

    const timer = window.setTimeout(() => setMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [message]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) {
      setMessage("Please select a rating before submitting.");
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setMessage("Reviews are not available right now.");
      return;
    }

    setSubmitting(true);
    setMessage(null);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setSubmitting(false);
      setMessage("Please login to submit a review.");
      onLoginRequired?.();
      return;
    }

    const { error } = await supabase.from("reviews").insert({
      product_id: productId,
      user_id: session.user.id,
      rating,
      comment: comment.trim() || null,
    });

    setSubmitting(false);

    if (error) {
      setMessage("Unable to submit review right now. Please try again.");
      return;
    }

    setRating(0);
    setComment("");
    setMessage(REVIEW_SUBMITTED_MESSAGE);
    onSuccess?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-luxe-border rounded-xl p-4 mt-4"
    >
      <p className="text-sm font-bold text-luxe-ink mb-2">
        Write a Review
      </p>

      <div className="flex items-center gap-1 mb-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
            className="p-0.5"
          >
            <Star
              className={clsx(
                "h-6 w-6",
                n <= rating
                  ? "text-luxe-gold fill-luxe-gold"
                  : "text-luxe-border"
              )}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        placeholder="Share your experience with this product"
        className="w-full text-xs rounded-xl border border-luxe-border bg-luxe-cream p-3 outline-none focus:border-luxe-pink text-luxe-ink"
      />

      {message ? (
        <p className="text-xs text-luxe-pink mt-2">{message}</p>
      ) : null}

      <div className="mt-3">
        <Button
          type="submit"
          loading={submitting}
          leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
        >
          Submit Review
        </Button>
      </div>
    </form>
  );
}