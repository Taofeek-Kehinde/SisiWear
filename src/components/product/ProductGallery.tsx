// src/components/product/ProductGallery.tsx

"use client";

import React, { useState } from "react";
import { ImageOff, Play } from "lucide-react";
import { LuxeImage } from "@/components/ui/LuxeImage";
import { clsx } from "clsx";
import type { ProductImage } from "@/types";

interface ProductGalleryProps {
  images: ProductImage[];
  videoUrl?: string | null;
  productName: string;
}

export function ProductGallery({
  images,
  videoUrl = null,
  productName,
}: ProductGalleryProps) {
  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);

  const activeImage = sorted[activeIndex];

  if (sorted.length === 0 && !videoUrl) {
    return (
      <div className="relative aspect-square rounded-2xl bg-luxe-beige border border-luxe-border flex flex-col items-center justify-center text-luxe-muted">
        <ImageOff className="h-8 w-8 mb-2 opacity-60" aria-hidden="true" />
        <span className="text-xs">No image available</span>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Main view */}
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-luxe-beige border border-luxe-border">
        {showVideo && videoUrl ? (
          <video
            src={videoUrl}
            controls
            playsInline
            className="w-full h-full object-cover"
          />
        ) : activeImage ? (
          <LuxeImage
            src={activeImage.image_url}
            alt={`${productName} - image ${activeIndex + 1}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            fallbackLabel={productName}
          />
        ) : null}
      </div>

      {/* Thumbnails */}
      {(sorted.length > 1 || videoUrl) && (
        <div className="flex items-center gap-2 mt-3 overflow-x-auto no-scrollbar">
          {sorted.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                setShowVideo(false);
                setActiveIndex(idx);
              }}
              aria-label={`View image ${idx + 1}`}
              className={clsx(
                "relative h-16 w-16 rounded-lg overflow-hidden border-2 shrink-0",
                !showVideo && idx === activeIndex
                  ? "border-luxe-pink"
                  : "border-luxe-border"
              )}
            >
              <LuxeImage
                src={img.image_url}
                alt={`${productName} thumbnail ${idx + 1}`}
                fill
                sizes="64px"
                className="object-cover"
                fallbackLabel=""
              />
            </button>
          ))}

          {videoUrl ? (
            <button
              type="button"
              onClick={() => setShowVideo(true)}
              aria-label="Play product video"
              className={clsx(
                "h-16 w-16 rounded-lg border-2 flex items-center justify-center bg-luxe-ink text-white shrink-0",
                showVideo ? "border-luxe-pink" : "border-luxe-border"
              )}
            >
              <Play className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}