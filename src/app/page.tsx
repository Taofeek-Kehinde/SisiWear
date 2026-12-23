// src/app/page.tsx

import React from "react";
import { HeroBanner } from "@/components/home/HeroBanner";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { FlashSaleSection } from "@/components/home/FlashSaleSection";
import { ProductFeed } from "@/components/home/ProductFeed";

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-8 pb-16">
      <HeroBanner />
      <CategoryGrid />
      <FlashSaleSection />
      <ProductFeed title="For You" />
    </div>
  );
}