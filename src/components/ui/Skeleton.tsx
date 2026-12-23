// src/components/ui/Skeleton.tsx

import React from "react";
import { clsx } from "clsx";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={clsx("luxe-shimmer rounded-lg", className)}
      aria-hidden="true"
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-luxe-border p-3 flex flex-col">
      <Skeleton className="w-full aspect-square rounded-xl" />
      <Skeleton className="h-4 w-3/4 mt-3" />
      <Skeleton className="h-4 w-1/2 mt-2" />
      <Skeleton className="h-5 w-2/5 mt-2" />
      <Skeleton className="h-9 w-full mt-3 rounded-xl" />
    </div>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden border border-luxe-border bg-white">
      <Skeleton className="w-full aspect-[4/3]" />
      <div className="p-2">
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}