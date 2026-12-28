// src/app/sell/page.tsx

import React from "react";
import Link from "next/link";
import {
  Store,
  ShieldCheck,
  Truck,
  TrendingUp,
  MessageCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "Sell on Bliss Wear | Bliss Wear",
  description:
    "Partner with Bliss Wear to sell hair, wigs, underwear, shoes, bags, makeup and beauty products to women across Nigeria.",
};

const benefits = [
  {
    icon: TrendingUp,
    title: "Reach More Buyers",
    body: "List your wigs, bundles, underwear, shoes, bags or beauty products in front of women shopping across Nigeria.",
  },
  {
    icon: Store,
    title: "Your Own Store Pricing",
    body: "Different stores can sell the same product at different prices. You control your variant prices, old prices and stock.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & Simple",
    body: "Orders are paid before delivery, and customer care supports buyers and sellers on WhatsApp.",
  },
  {
    icon: Truck,
    title: "Nationwide Delivery",
    body: "Sell to customers in Lagos and across all 36 states with clear delivery timelines.",
  },
];

const requirements = [
  "A legitimate beauty, hair, fashion or underwear business",
  "Clear product photos (uploaded to Cloudinary)",
  "Accurate product names, prices, old prices and stock counts",
  "Working phone number and WhatsApp contact for order updates",
  "Ability to pack and hand over orders promptly after payment confirmation",
];

export default function SellPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I want to sell my products on Bliss Wear."
  );

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6 pb-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-luxe-pink hover:underline mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Home</span>
      </Link>

      <div className="mb-6">
        <h1 className="font-script text-3xl sm:text-4xl text-luxe-pink">
          Sell on Bliss Wear
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          Join Bliss Wear as a store and sell hair, wigs, underwear, shoes, bags,
          makeup, skincare and accessories to women in Nigeria.
        </p>
      </div>

      {/* Benefits */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {benefits.map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="bg-white border border-luxe-border rounded-2xl p-4"
          >
            <div className="h-9 w-9 rounded-full bg-luxe-pink-soft flex items-center justify-center mb-2">
              <Icon className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            </div>
            <h2 className="text-xs font-bold text-luxe-ink">{title}</h2>
            <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
              {body}
            </p>
          </div>
        ))}
      </section>

      {/* Requirements */}
      <section className="bg-white border border-luxe-border rounded-2xl p-4 mb-5">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
          <h2 className="text-sm font-bold text-luxe-ink">
            What You Need to Get Started
          </h2>
        </div>
        <ul className="space-y-2 text-xs text-luxe-muted">
          {requirements.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2
                className="h-3.5 w-3.5 text-luxe-green shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Payment note */}
      <section className="bg-luxe-beige border border-luxe-border rounded-2xl p-4 flex items-start gap-3 mb-8">
        <ShieldCheck
          className="h-5 w-5 text-luxe-green shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            How Orders Work
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            Customers pay before delivery through Paystack or bank transfer.
            Once payment is confirmed, you receive the order details and
            delivery information. Stock is reserved for 30 minutes while
            payment is completed.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Ready to Sell on Bliss Wear?
        </h2>
        <p className="text-xs text-luxe-muted mt-1">
          Message our onboarding team on WhatsApp to get your store set up.
        </p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 mt-4 bg-luxe-pink text-white text-xs font-semibold rounded-xl px-5 py-2.5 hover:bg-luxe-pink-dark transition-colors"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Chat on WhatsApp ({WHATSAPP_PRIMARY})</span>
        </a>
      </section>
    </div>
  );
}