// src/components/home/HeroBanner.tsx

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ImageOff } from "lucide-react";
import { LuxeImage } from "@/components/ui/LuxeImage";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { getActiveBanners } from "@/lib/api";
import type { PromoBanner } from "@/types";

export function HeroBanner() {
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      const res = await getActiveBanners();
      if (!mounted) return;

      if (res.error) {
        setError(res.error);
        setBanners([]);
      } else {
        setBanners(res.data ?? []);
        setError(null);
      }
      setLoading(false);
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Auto-rotate only if there are multiple banners
  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((i) => (i + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (loading) {
    return (
      <section className="w-full">
        <Skeleton className="w-full h-[220px] sm:h-[320px] rounded-2xl" />
      </section>
    );
  }

  if (banners.length === 0) {
    return (
      <section className="w-full">
        <EmptyState
          icon={ImageOff}
          title="No active promotions"
          description={
            error
              ? "Promotions are currently unavailable. Please check back shortly."
              : "Promotional banners will appear here once added."
          }
        />
      </section>
    );
  }

  const banner = banners[activeIndex];
  const bannerImage =
    banner.image_url && banner.image_url !== failedImageUrl
      ? banner.image_url
      : "/banner.webp";

  return (
    <section className="w-full">
      <div className="relative rounded-2xl overflow-hidden bg-luxe-pink min-h-[220px] sm:min-h-[320px] flex items-center">
        <div className="absolute inset-0">
          <LuxeImage
            src={bannerImage}
            alt={banner.title}
            fill
            priority
            sizes="100vw"
            className="object-cover scale-110 sm:scale-105"
            fallbackLabel={banner.title}
            onError={() => {
              if (banner.image_url) setFailedImageUrl(banner.image_url);
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-transparent" />
        </div>

        <div className="relative z-10 p-5 sm:p-10 max-w-lg text-white">
          <p className="font-script text-2xl sm:text-4xl text-luxe-gold-soft leading-none">
            {banner.title}
          </p>
          {banner.subtitle ? (
            <h1 className="text-xl sm:text-3xl font-extrabold mt-2 leading-tight">
              {banner.subtitle}
            </h1>
          ) : null}
          {banner.description ? (
            <p className="text-xs sm:text-sm text-white/85 mt-2">
              {banner.description}
            </p>
          ) : null}

          {banner.cta_label && banner.cta_href ? (
            <Link
              href={banner.cta_href}
              className="inline-flex items-center gap-2 mt-4 bg-white text-luxe-pink-dark font-bold text-xs sm:text-sm px-4 py-2.5 rounded-full hover:bg-luxe-cream transition-colors"
            >
              <span>{banner.cta_label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        {banners.length > 1 && (
          <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5">
            {banners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Go to banner ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-5 bg-white"
                    : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}