// src/app/page.tsx

import React from "react";
import { HeroBanner } from "@/components/home/HeroBanner";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { FlashSaleSection } from "@/components/home/FlashSaleSection";
import { ProductFeed } from "@/components/home/ProductFeed";

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-8 pb-16">
      <section className="rounded-2xl border border-luxe-border bg-white px-5 py-5 sm:px-8 sm:py-6">
        <h1 className="text-2xl font-extrabold leading-tight text-luxe-ink sm:text-3xl lg:text-4xl">
          Wigs, Clothes, Nails &amp; Beauty For Ladies
        </h1>
        <p className="mt-2 text-sm text-luxe-muted sm:text-base">
          Everything a lady needs in one store. Shop in Nigeria, delivered nationwide.
        </p>
      </section>
      <HeroBanner />
      <CategoryGrid />
      <FlashSaleSection />
      <ProductFeed title="For You" />
    </div>
  );
}