// src/components/layout/FeaturesBar.tsx

import React from "react";
import { Truck, ShieldCheck, CreditCard, RefreshCw } from "lucide-react";

const features = [
  {
    icon: Truck,
    label: "Delivery ₦5,000",
  },
  {
    icon: ShieldCheck,
    label: "100% Human Hair",
  },
  {
    icon: CreditCard,
    label: "Pay Before Delivery",
  },
  {
    icon: RefreshCw,
    label: "Easy Exchange",
  },
] as const;

export function FeaturesBar() {
  return (
    <section className="w-full bg-white border-y border-luxe-border">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 grid grid-cols-2 md:grid-cols-4 gap-3">
        {features.map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex items-center gap-2 text-xs sm:text-sm text-luxe-ink"
          >
            <span className="h-8 w-8 rounded-full bg-luxe-pink-soft flex items-center justify-center shrink-0">
              <Icon className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            </span>
            <span className="font-medium leading-tight">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}