// src/app/stores/page.tsx

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Store as StoreIcon,
  BadgeCheck,
  ArrowLeft,
  ArrowRight,
  PackageOpen,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import type { Store } from "@/types";
import { LuxeImage } from "@/components/ui/LuxeImage";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      const supabase = getSupabase();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data, error: err } = await supabase
        .from("stores")
        .select("id, name, slug, logo_url, is_verified, is_active")
        .eq("is_active", true)
        .order("name", { ascending: true });

      if (!mounted) return;

      if (err) {
        setError(err.message);
        setStores([]);
      } else {
        setStores((data as Store[]) ?? []);
        setError(null);
      }
      setLoading(false);
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 pb-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-luxe-pink hover:underline mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Home</span>
      </Link>

      <div className="mb-6">
        <h1 className="font-script text-3xl sm:text-4xl text-luxe-pink">
          Official Stores
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          Browse stores selling on Bliss Wear. Different stores can offer the same
          product at different prices—select the store option you prefer on any
          product page.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : stores.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No stores listed yet"
          description={
            error
              ? "Stores are currently unavailable. Please check back shortly."
              : "Verified stores will appear here once added."
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {stores.map((store) => (
            <Link
              key={store.id}
              href={`/category/all?store=${encodeURIComponent(store.slug)}`}
              className="group bg-white border border-luxe-border hover:border-luxe-pink rounded-2xl p-4 flex items-center gap-3 transition-colors"
            >
              <div className="relative h-14 w-14 rounded-full overflow-hidden bg-luxe-beige border border-luxe-border shrink-0">
                {store.logo_url ? (
                  <LuxeImage
                    src={store.logo_url}
                    alt={store.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                    fallbackLabel={store.name}
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-luxe-pink">
                    <StoreIcon className="h-6 w-6" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-bold text-luxe-ink truncate">
                    {store.name}
                  </p>
                  {store.is_verified ? (
                    <BadgeCheck
                      className="h-4 w-4 text-luxe-green shrink-0"
                      aria-label="Verified store"
                    />
                  ) : null}
                </div>
                <p className="text-[11px] text-luxe-muted mt-0.5">
                  View store products
                </p>
              </div>

              <ArrowRight
                className="h-4 w-4 text-luxe-muted group-hover:text-luxe-pink shrink-0"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}