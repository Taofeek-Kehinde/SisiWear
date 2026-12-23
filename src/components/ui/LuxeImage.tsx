// src/components/ui/LuxeImage.tsx

"use client";

import React, { useEffect, useState } from "react";
import Image, { ImageProps } from "next/image";
import { ImageOff } from "lucide-react";
import { clsx } from "clsx";

interface LuxeImageProps extends Omit<ImageProps, "onLoad" | "onError"> {
  containerClassName?: string;
  fallbackLabel?: string;
  onError?: () => void;
}

export function LuxeImage({
  src,
  alt,
  containerClassName,
  className,
  fallbackLabel = "Image unavailable",
  onError,
  fill = true,
  sizes = "(max-width: 768px) 50vw, 25vw",
  ...rest
}: LuxeImageProps) {
  const [imageStatus, setImageStatus] = useState<{
    src: ImageProps["src"];
    status: "loading" | "loaded" | "error";
  } | null>(null);

  const status = imageStatus?.src === src ? imageStatus.status : "loading";
  const isLoading = status === "loading";
  const hasError = status === "error";

  useEffect(() => {
    if (!src || !isLoading) return;
    const timer = setTimeout(() => {
      setImageStatus({ src, status: "error" });
      onError?.();
    }, 8000);
    return () => clearTimeout(timer);
  }, [src, isLoading, onError]);

  if (!src || hasError) {
    return (
      <div
        className={clsx(
          "flex flex-col items-center justify-center bg-luxe-beige text-luxe-muted",
          fill && "absolute inset-0",
          containerClassName
        )}
        aria-label={fallbackLabel}
      >
        <ImageOff className="h-6 w-6 mb-1 opacity-60" aria-hidden="true" />
        <span className="text-[10px] px-2 text-center line-clamp-1">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <div
      className={clsx(
        "overflow-hidden bg-luxe-beige",
        fill ? "absolute inset-0" : "relative",
        containerClassName
      )}
    >
      {isLoading && (
        <div className="absolute inset-0 luxe-shimmer" aria-hidden="true" />
      )}

      <Image
        src={src}
        alt={alt}
        fill={fill}
        sizes={sizes}
        unoptimized
        className={clsx(
          "object-cover transition-opacity duration-300",
          isLoading ? "opacity-0" : "opacity-100 luxe-fade-in",
          className
        )}
        onLoad={() => setImageStatus({ src, status: "loaded" })}
        onError={() => {
          setImageStatus({ src, status: "error" });
          onError?.();
        }}
        {...rest}
      />
    </div>
  );
}