// src/app/terms/page.tsx

import React from "react";
import Link from "next/link";
import {
  FileText,
  ShieldCheck,
  CreditCard,
  Truck,
  RefreshCw,
  UserCheck,
  MessageCircle,
  ArrowLeft,
  AlertTriangle,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "Terms and Conditions | Bliss Wear",
  description:
    "Terms and Conditions for shopping on Bliss Wear, including accounts, pricing, payment before delivery, returns and acceptable use.",
};

export default function TermsPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I have a question about your Terms and Conditions."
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
          Terms and Conditions
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          Please read these terms carefully before using Bliss Wear. By browsing,
          creating an account or placing an order, you agree to these terms.
        </p>
      </div>

      <div className="space-y-4">
        {/* 1. About Bliss Wear */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              1. About Bliss Wear
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            Bliss Wear is an online beauty and fashion store for women in Nigeria.
            We list products across hair, wigs, underwear, shoes, bags,
            eyelashes, makeup, nails, skincare, perfume, hair care tools and
            accessories. Products may be sold by different stores at different
            prices, and stock is subject to availability.
          </p>
        </section>

        {/* 2. Accounts & Guest Shopping */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <UserCheck className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              2. Guest Shopping &amp; Accounts
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            You can browse and add items to your cart as a guest without signing
            in. To complete checkout, save wishlist items or view order history,
            you must create an account or log in. You are responsible for
            keeping your login details secure and for all activity under your
            account.
          </p>
        </section>

        {/* 3. Pricing & Slashed Old Prices */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <CreditCard className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              3. Pricing &amp; Old Prices
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            Prices are shown in Nigerian Naira. Where an old price is displayed
            with a strike-through, it represents the previous selling price and
            the discount percentage is calculated from that old price. Prices
            and stock can change without notice. Delivery fees apply to orders
            and are shown at checkout based on your location.
          </p>
        </section>

        {/* 4. Payment Before Delivery */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck
              className="h-4 w-4 text-luxe-green"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-luxe-ink">
              4. Payment Before Delivery
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            All orders must be paid for before delivery. Payments are processed
            securely through Paystack or bank transfer. Bliss Wear never stores
            your full card number or CVV. When you check out the last available
            unit, the item is reserved for 30 minutes while payment is
            confirmed. If payment is not completed within 30 minutes, the
            reservation expires and the item may be released to other
            customers.
          </p>
        </section>

        {/* 5. Delivery */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Truck className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              5. Delivery
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            Delivery timelines depend on your state and chosen delivery method.
            Lagos same-day delivery may be available for eligible orders.
            Nationwide delivery is available across Nigeria. You must provide
            accurate contact and delivery details; delays caused by incorrect
            details are the customer&apos;s responsibility.
          </p>
        </section>

        {/* 6. Returns & Refunds */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <RefreshCw className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              6. Returns &amp; Refunds
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            Eligible items may be returned within 48 hours of delivery under our
            Return Policy. Hygiene items, opened cosmetics, underwear, lashes,
            pierced jewellery and altered wigs or bundles cannot be returned
            unless faulty. Delivery fees are non-refundable unless the return is
            due to our error. See our Return Policy and Returns &amp; Refund
            Timeline for full details.
          </p>
        </section>

        {/* 7. Acceptable Use & Security */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle
              className="h-4 w-4 text-luxe-red"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-luxe-ink">
              7. Acceptable Use &amp; Security
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            You agree not to misuse the platform, attempt unauthorised access,
            upload malicious files, scrape the store, or interfere with other
            users. We may suspend or terminate accounts that violate these
            terms. Customer care will never ask for your password or full card
            details.
          </p>
        </section>
      </div>

      {/* Contact CTA */}
      <section className="mt-8 bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Questions About These Terms?
        </h2>
        <p className="text-xs text-luxe-muted mt-1">
          Chat with Bliss Wear customer care on WhatsApp for clarification.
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