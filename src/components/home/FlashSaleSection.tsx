// src/components/home/FlashSaleSection.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clock, Zap, ArrowRight } from "lucide-react";
import { getFlashSales } from "@/lib/api";
import type { FlashSale } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";

function getTimeLeft(endsAt: string) {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return { expired: true, h: 0, m: 0, s: 0 };
  const totalSeconds = Math.floor(diff / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return { expired: false, h, m, s };
}

export function FlashSaleSection() {
  const [sales, setSales] = useState<FlashSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let mounted = true;

    async function load() {
      const res = await getFlashSales();
      if (!mounted) return;
      setSales(res.data ?? []);
      setLoading(false);
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeSales = useMemo(
    () =>
      sales.filter(
        (s) =>
          s.is_active &&
          new Date(s.ends_at).getTime() > now
      ),
    [sales, now]
  );

  if (loading) {
    return (
      <section className="w-full">
        <div className="rounded-2xl bg-luxe-pink-soft border border-luxe-border p-4">
          <div className="h-6 w-40 luxe-shimmer rounded mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (activeSales.length === 0) return null;

  const first = activeSales[0];
  const timeLeft = getTimeLeft(first.ends_at);

  return (
    <section className="w-full">
      <div className="rounded-2xl bg-luxe-pink-soft border border-luxe-border p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-luxe-pink" aria-hidden="true" />
            <h2 className="font-script text-2xl sm:text-3xl text-luxe-pink">
              Flash Sales
            </h2>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-luxe-border rounded-full px-3 py-1 text-xs font-semibold text-luxe-ink">
            <Clock className="h-3.5 w-3.5 text-luxe-pink" aria-hidden="true" />
            <span>
              Ends in{" "}
              {String(timeLeft.h).padStart(2, "0")}h :{" "}
              {String(timeLeft.m).padStart(2, "0")}m :{" "}
              {String(timeLeft.s).padStart(2, "0")}s
            </span>
          </div>

          <Link
            href="/category/all"
            className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-luxe-pink hover:underline"
          >
            <span>See All</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {activeSales.map((sale) => {
            const variant = sale.variant;
            const product = variant?.product;
            if (!variant || !product) return null;

            return (
              <ProductCard
                key={sale.id}
                product={{
                  ...product,
                  variants: [
                    {
                      ...variant,
                      price: sale.discount_price,
                    },
                  ],
                  min_price: sale.discount_price,
                  min_old_price: variant.price,
                  total_stock: variant.stock,
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}