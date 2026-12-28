// src/app/about/page.tsx

import React from "react";
import Link from "next/link";
import {
  Crown,
  Heart,
  ShoppingBag,
  ShieldCheck,
  Truck,
  MessageCircle,
  ArrowRight,
  Store,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "About Bliss Wear | Hair, Wigs, Shoes, Bags, Makeup & Beauty Store in Lagos",
  description:
    "Learn about Bliss Wear, Nigeria's luxury beauty and fashion store for women: hair, wigs, underwear, shoes, bags, makeup, skincare and more.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "Authentic Quality",
    body: "We focus on quality hair, beauty and fashion products with clear descriptions and real customer reviews.",
  },
  {
    icon: Store,
    title: "Multiple Stores",
    body: "Different verified stores can offer the same product at different prices, so you can compare and choose what suits you.",
  },
  {
    icon: ShoppingBag,
    title: "Easy Guest Shopping",
    body: "Browse and add to cart without creating an account. Login or sign up only when you are ready to check out.",
  },
  {
    icon: Heart,
    title: "Made for Women",
    body: "From wigs and bundles to underwear, shoes, bags, lashes, makeup and skincare, everything is curated for women.",
  },
];

export default function AboutPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I would like to know more about Bliss Wear."
  );

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6 pb-16">
      {/* Hero */}
      <section className="text-center mb-8">
        <div className="h-14 w-14 rounded-full bg-luxe-pink-soft flex items-center justify-center mx-auto mb-3">
          <Crown className="h-7 w-7 text-luxe-pink" aria-hidden="true" />
        </div>
        <h1 className="font-script text-3xl sm:text-4xl text-luxe-pink">
          About Bliss Wear
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2 max-w-xl mx-auto">
          Bliss Wear is a beauty and fashion store built for women in Nigeria.
          Shop hair, wigs, underwear, shoes, bags, lashes, makeup, skincare,
          perfume, hair care tools and accessories in one place.
        </p>
      </section>

      {/* What we offer */}
      <section className="bg-white border border-luxe-border rounded-2xl p-5 mb-6">
        <h2 className="text-sm font-bold text-luxe-ink mb-2">
          Everything for Her
        </h2>
        <p className="text-xs text-luxe-muted leading-relaxed">
          Whether you are looking for a new wig, bundles, frontals, bras,
          panties, heels, sneakers, handbags, eyelashes, lipstick, press-on
          nails, face serum, body mist or a hair straightener, Bliss Wear brings
          it together in a clean, fast shopping experience.
        </p>
      </section>

      {/* Values grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {values.map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="bg-white border border-luxe-border rounded-2xl p-4"
          >
            <div className="h-9 w-9 rounded-full bg-luxe-pink-soft flex items-center justify-center mb-2">
              <Icon className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            </div>
            <h3 className="text-xs font-bold text-luxe-ink">{title}</h3>
            <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
              {body}
            </p>
          </div>
        ))}
      </section>

      {/* Delivery & Payment */}
      <section className="bg-luxe-beige border border-luxe-border rounded-2xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Truck className="h-5 w-5 text-luxe-pink" aria-hidden="true" />
          <h2 className="text-sm font-bold text-luxe-ink">
            Delivery &amp; Payment
          </h2>
        </div>
        <p className="text-xs text-luxe-muted leading-relaxed">
          Bliss Wear delivers nationwide across Nigeria with Lagos same-day
          options where available. All orders must be paid for before delivery.
          Payments are processed securely through Paystack, and card details
          are never stored on Bliss Wear.
        </p>
      </section>

      {/* Customer Care */}
      <section className="bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          We Are Here to Help
        </h2>
        <p className="text-xs text-luxe-muted mt-1">
          Have a question about a product, your order or delivery? Chat with
          our customer care team on WhatsApp.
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

      <div className="text-center mt-6">
        <Link
          href="/category/all"
          className="inline-flex items-center gap-2 text-xs font-semibold text-luxe-pink hover:underline"
        >
          <span>Start Shopping</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}