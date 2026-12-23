// src/app/flash-sales/page.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Zap, Clock, ArrowLeft, PackageOpen } from "lucide-react";
import { getFlashSales } from "@/lib/api";
import type { FlashSale } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

function getTimeLeft(endsAt: string) {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return { expired: true, h: 0, m: 0, s: 0 };
  const totalSeconds = Math.floor(diff / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return { expired: false, h, m, s };
}

export default function FlashSalesPage() {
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
        (s) => s.is_active && new Date(s.ends_at).getTime() > now
      ),
    [sales, now]
  );

  const firstEnd =
    activeSales.length > 0
      ? activeSales.reduce((earliest, s) =>
          new Date(s.ends_at) < new Date(earliest.ends_at) ? s : earliest
        ).ends_at
      : null;

  const timeLeft = firstEnd ? getTimeLeft(firstEnd) : null;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6 pb-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-luxe-pink hover:underline mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Home</span>
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2">
          {/* <Zap className="h-6 w-6 text-luxe-pink" aria-hidden="true" /> */}
          <h1 className="font-script text-3xl sm:text-4xl text-luxe-pink">
            Flash Sales
          </h1>
        </div>

        {timeLeft && !timeLeft.expired ? (
          <div className="flex items-center gap-1.5 bg-white border border-luxe-border rounded-full px-4 py-1.5 text-xs font-semibold text-luxe-ink">
            <Clock className="h-3.5 w-3.5 text-luxe-pink" aria-hidden="true" />
            <span>
              Ends in {String(timeLeft.h).padStart(2, "0")}h :{" "}
              {String(timeLeft.m).padStart(2, "0")}m :{" "}
              {String(timeLeft.s).padStart(2, "0")}s
            </span>
          </div>
        ) : null}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : activeSales.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No active flash sales"
          description="Check back soon for limited-time beauty and fashion deals."
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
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
      )}
    </div>
  );
}