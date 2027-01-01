// src/components/ui/LuxeImage.tsx

"use client";

import React, { useEffect, useState } from "react";
import Image, { ImageProps } from "next/image";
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
  const [imageStatus, setImageStatus] = useState<"loading" | "loaded">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setImageStatus("loading");
    setAttempt(0);
  }, [src]);

  useEffect(() => {
    if (!src || imageStatus === "loaded") return;

    const timer = setTimeout(() => {
      setAttempt((current) => {
        if (current >= 5) return current;
        return current + 1;
      });
    }, attempt === 0 ? 500 : 2500);

    return () => clearTimeout(timer);
  }, [src, attempt, imageStatus]);

  useEffect(() => {
    if (!src || imageStatus === "loaded") return;

    function retryWhenVisible() {
      if (document.visibilityState === "visible") {
        setAttempt((current) => (current < 5 ? current + 1 : current));
      }
    }

    document.addEventListener("visibilitychange", retryWhenVisible);
    window.addEventListener("focus", retryWhenVisible);
    return () => {
      document.removeEventListener("visibilitychange", retryWhenVisible);
      window.removeEventListener("focus", retryWhenVisible);
    };
  }, [src, imageStatus]);

  if (!src) {
    return (
      <div
        className={clsx(
          "luxe-shimmer",
          fill && "absolute inset-0",
          containerClassName
        )}
        aria-label={fallbackLabel}
      />
    );
  }

  const retrySrc = (() => {
    if (
      attempt === 0 ||
      typeof src !== "string" ||
      !/^https?:\/\//i.test(src)
    ) {
      return src;
    }

    const separator = src.includes("?") ? "&" : "?";
    return `${src}${separator}sisi_retry=${attempt}`;
  })();

  const isLoading = imageStatus === "loading";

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
        src={retrySrc}
        alt={alt}
        fill={fill}
        sizes={sizes}
        unoptimized
        className={clsx(
          "object-cover transition-opacity duration-300",
          isLoading ? "opacity-0" : "opacity-100 luxe-fade-in",
          className
        )}
        onLoad={() => setImageStatus("loaded")}
        onError={() => {
          setImageStatus("loading");
          setAttempt((current) => (current < 5 ? current + 1 : current));
          if (attempt >= 4) onError?.();
        }}
        {...rest}
      />
    </div>
  );
}