// src/components/cart/CartSummary.tsx

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { Button } from "@/components/ui/Button";
import { DEFAULT_DELIVERY_FEE } from "@/lib/constants";
import { formatNaira } from "@/lib/format";

export function CartSummary() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.getSubtotal());

  const hasOutOfStock = items.some((i) => i.stock <= 0);

  const deliveryFee = items.length === 0 ? 0 : DEFAULT_DELIVERY_FEE;

  const total = subtotal + deliveryFee;

  const handleCheckout = () => {
    router.push("/checkout");
  };

  return (
    <aside className="bg-white border border-luxe-border rounded-2xl p-4 sticky top-20">
      <h2 className="text-sm font-bold text-luxe-ink uppercase tracking-wide">
        Cart Summary
      </h2>

      <div className="mt-3 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-luxe-muted">Subtotal</span>
          <span className="font-semibold text-luxe-ink">
            {formatNaira(subtotal)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-luxe-muted">Delivery</span>
          <span className="font-semibold text-luxe-ink">
            {items.length === 0 ? "—" : formatNaira(deliveryFee)}
          </span>
        </div>

        <div className="border-t border-luxe-border pt-2 flex items-center justify-between">
          <span className="text-sm font-bold text-luxe-ink">Total</span>
          <span className="text-base font-extrabold text-luxe-ink">
            {formatNaira(total)}
          </span>
        </div>
      </div>

      {hasOutOfStock ? (
        <p className="text-[11px] text-luxe-red mt-3">
          Remove out-of-stock items before checking out.
        </p>
      ) : null}

      <div className="mt-4">
        <Button
          fullWidth
          size="lg"
          disabled={items.length === 0 || hasOutOfStock}
          onClick={handleCheckout}
        >
          Checkout ({formatNaira(total)})
        </Button>
      </div>

      <div className="flex items-center gap-1.5 mt-3 text-[11px] text-luxe-muted">
        <ShieldCheck className="h-4 w-4 text-luxe-green shrink-0" aria-hidden="true" />
        <span>Secure Checkout — Pay Before Delivery</span>
      </div>
    </aside>
  );
}