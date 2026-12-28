// src/components/layout/TopBar.tsx

import React from "react";
import Link from "next/link";
import { Phone } from "lucide-react";
import { CALL_TO_ORDER_NUMBERS } from "@/lib/constants";

export function TopBar() {
  return (
    <div className="w-full bg-luxe-ink border-b border-luxe-gold text-xs text-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 h-9 flex items-center justify-between gap-2">
        {/* Call to order */}
        <div className="flex items-center gap-1.5 min-w-0">
          <Phone className="h-3.5 w-3.5 text-luxe-pink shrink-0" aria-hidden="true" />
          <span className="font-semibold shrink-0 hidden sm:inline">
            CALL TO ORDER:
          </span>
          <a
            href={`tel:${CALL_TO_ORDER_NUMBERS[0]}`}
            className="truncate hover:text-luxe-pink font-medium"
          >
            {CALL_TO_ORDER_NUMBERS[0]}
          </a>
          <span className="hidden md:inline text-luxe-gold-soft">/</span>
          <a
            href={`tel:${CALL_TO_ORDER_NUMBERS[1]}`}
            className="hidden md:inline truncate hover:text-luxe-pink font-medium"
          >
            {CALL_TO_ORDER_NUMBERS[1]}
          </a>
        </div>

        {/* Right links */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/sell"
            className="hidden sm:inline hover:text-luxe-pink font-medium"
          >
            Sell on Bliss Wear
          </Link>
          <Link
            href="/help"
            className="hover:text-luxe-pink font-medium"
          >
            Help
          </Link>
        </div>
      </div>
    </div>
  );
}