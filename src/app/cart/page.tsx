// src/app/cart/page.tsx

"use client";

import React from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { CartSummary } from "@/components/cart/CartSummary";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { RecentlyViewedRail } from "@/components/product/RecentlyViewedRail";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const isHydrated = useCartStore((s) => s.isHydrated);
  const totalItems = useCartStore((s) => s.getTotalItems());

  if (!isHydrated) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6">
        <div className="h-6 w-32 luxe-shimmer rounded mb-4" />
        <div className="h-40 w-full luxe-shimmer rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6 pb-16">
      <h1 className="text-lg sm:text-xl font-extrabold text-luxe-ink mb-4">
        Cart ({totalItems})
      </h1>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Browse hair, wigs, shoes, bags, makeup and more—your selections will stay here even before you sign in."
          action={
            <Link href="/category/all">
              <Button>Shop Now</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <CartItemRow key={item.variant_id} item={item} />
            ))}
          </div>

          <div className="lg:col-span-1">
            <CartSummary />
          </div>
        </div>
      )}

      <RecentlyViewedRail />
    </div>
  );
}