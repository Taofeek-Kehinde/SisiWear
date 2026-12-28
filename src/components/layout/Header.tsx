// src/components/layout/Header.tsx

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  Search,
  User,
  ShoppingCart,
  X,
  Heart,
  LayoutGrid,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { CATEGORY_SLUGS } from "@/lib/constants";

const CATEGORY_LABELS: Record<string, string> = {
  hair: "Hair & Wigs",
  underwear: "Underwear & Lingerie",
  shoes: "Shoes",
  bags: "Bags",
  eyelashes: "Eyelashes",
  makeup: "Makeup",
  nails: "Nails",
  skincare: "Skincare",
  perfume: "Perfume",
  "hair-care-tools": "Hair Care & Tools",
  accessories: "Accessories",
};

export function Header() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const totalItems = useCartStore((s) =>
    s.isHydrated ? s.getTotalItems() : 0
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setMobileMenuOpen(false);
    router.push(`/category/all?search=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-luxe-border">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center gap-2 sm:gap-4">
        {/* Hamburger — mobile only */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="p-2 rounded-lg hover:bg-luxe-pink-soft text-luxe-ink md:hidden"
          aria-label="Open menu"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        {/* Logo */}
        <Link href="/" className="flex flex-col leading-none shrink-0">
          <span className="font-script text-2xl sm:text-3xl font-bold text-luxe-pink">
            Bliss Wear
          </span>
          <span className="text-[9px] tracking-widest uppercase text-luxe-gold hidden sm:block">
            Hair · Beauty · Fashion
          </span>
        </Link>

        {/* Desktop Search bar */}
        <form
          onSubmit={handleSearch}
          className="flex-1 hidden md:flex items-center bg-luxe-beige rounded-full border border-luxe-border focus-within:border-luxe-pink overflow-hidden"
        >
          <span className="pl-3 text-luxe-muted">
            <Search className="h-4 w-4" aria-hidden="true" />
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search wigs, hair, shoes, bags and more"
            className="flex-1 bg-transparent px-2 py-2 text-sm outline-none text-luxe-ink placeholder:text-luxe-muted"
          />
          <button
            type="submit"
            className="bg-luxe-pink text-white text-xs font-semibold px-4 py-2 my-1 mr-1 rounded-full hover:bg-luxe-pink-dark"
          >
            Search
          </button>
        </form>

        {/* Account */}
        <Link
          href="/account"
          className="hidden sm:flex items-center gap-1.5 px-2 py-1.5 rounded-lg hover:bg-luxe-pink-soft text-luxe-ink"
        >
          <User className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-medium hidden lg:inline">Account</span>
        </Link>

        {/* Cart */}
        <Link
          href="/cart"
          className="relative ml-auto flex items-center gap-1.5 px-2 py-1.5 rounded-lg hover:bg-luxe-pink-soft text-luxe-ink md:ml-0"
          aria-label={`Cart with ${totalItems} items`}
        >
          <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-medium hidden lg:inline">Cart</span>
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-luxe-pink text-white text-[10px] font-bold flex items-center justify-center">
              {totalItems > 99 ? "99+" : totalItems}
            </span>
          )}
        </Link>
      </div>

      {/* Mobile search bar */}
      <div className="md:hidden px-3 pb-2.5">
        <form
          onSubmit={handleSearch}
          className="flex items-center bg-luxe-beige rounded-full border border-luxe-border focus-within:border-luxe-pink overflow-hidden"
        >
          <span className="pl-3 text-luxe-muted">
            <Search className="h-4 w-4" aria-hidden="true" />
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search wigs, hair, shoes, bags and more"
            className="flex-1 bg-transparent px-2 py-2 text-sm outline-none text-luxe-ink placeholder:text-luxe-muted"
          />
          <button
            type="submit"
            className="bg-luxe-pink text-white text-xs font-semibold px-3 py-1.5 my-1 mr-1 rounded-full hover:bg-luxe-pink-dark"
          >
            Search
          </button>
        </form>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-luxe-border bg-white px-3 py-3">
          <nav className="space-y-1">
            <Link
              href="/category/all"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-luxe-ink hover:bg-luxe-pink-soft"
            >
              <LayoutGrid className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
              <span>Shop All Products</span>
            </Link>

            {CATEGORY_SLUGS.map((slug) => (
              <Link
                key={slug}
                href={`/category/${slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-xs font-medium text-luxe-ink hover:bg-luxe-pink-soft"
              >
                {CATEGORY_LABELS[slug] ?? slug}
              </Link>
            ))}

            <div className="border-t border-luxe-border my-2" />

            <Link
              href="/wishlist"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-luxe-ink hover:bg-luxe-pink-soft"
            >
              <Heart className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
              <span>Wishlist</span>
            </Link>

            <Link
              href="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-luxe-ink hover:bg-luxe-pink-soft"
            >
              <User className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
              <span>Account / Orders</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}