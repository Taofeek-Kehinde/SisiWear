// src/app/help/return-policy/page.tsx

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  MessageCircle,
  ArrowLeft,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "Return Policy | Bliss Wear",
  description:
    "Official Bliss Wear return policy covering eligibility, timelines, item condition rules and refund terms.",
};

const eligibleItems = [
  "Item arrived damaged, defective or expired",
  "You received the wrong product, size or color variant",
  "Item is missing parts or accessories included in the listing",
  "Return request is made within 48 hours of delivery",
  "Item is unused and in its original packaging",
];

const ineligibleItems = [
  "Requests made after 48 hours of delivery",
  "Items that have been used, worn, washed or altered",
  "Opened cosmetics, skincare, perfume or makeup",
  "Underwear, shapewear, lashes and pierced jewellery (unless faulty)",
  "Wigs or hair bundles that have been cut, coloured or installed",
  "Items returned without original packaging or missing parts",
];

export default function ReturnPolicyPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I have a question about the return policy."
  );

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6 pb-16">
      <Link
        href="/help"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-luxe-pink hover:underline mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Help</span>
      </Link>

      <div className="mb-6">
        <h1 className="font-script text-3xl sm:text-4xl text-luxe-pink">
          Return Policy
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          Please read this policy carefully before requesting a return or
          exchange on Bliss Wear.
        </p>
      </div>

      {/* Summary */}
      <section className="bg-luxe-pink-soft border border-luxe-border rounded-2xl p-4 mb-6 flex items-start gap-3">
        <Clock className="h-5 w-5 text-luxe-pink shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            48-Hour Return Window
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            Eligible items can be returned within 48 hours of delivery. All
            orders must be paid for before delivery. Contact customer care
            before sending any item back.
          </p>
        </div>
      </section>

      {/* Eligible vs not eligible */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2
              className="h-4 w-4 text-luxe-green"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-luxe-ink">
              Eligible for Return
            </h2>
          </div>
          <ul className="space-y-2 text-xs text-luxe-muted">
            {eligibleItems.map((item) => (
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

        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="h-4 w-4 text-luxe-red" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              Not Eligible for Return
            </h2>
          </div>
          <ul className="space-y-2 text-xs text-luxe-muted">
            {ineligibleItems.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <XCircle
                  className="h-3.5 w-3.5 text-luxe-red shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Refund & exchange terms */}
      <section className="mt-5 bg-white border border-luxe-border rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <RefreshCw className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
          <h2 className="text-sm font-bold text-luxe-ink">
            Refund &amp; Exchange Terms
          </h2>
        </div>
        <ul className="space-y-2 text-xs text-luxe-muted list-disc pl-4">
          <li>
            Approved returns are exchanged where stock is available, or
            refunded to the original payment method.
          </li>
          <li>
            Refunds are processed after the returned item is received and
            inspected.
          </li>
          <li>
            Delivery fees are non-refundable unless the return is due to our
            error (wrong or faulty item).
          </li>
          <li>
            Refund processing timelines are shown on the Returns &amp; Refund
            Timeline page.
          </li>
        </ul>
      </section>

      {/* Payment safety */}
      <section className="mt-5 bg-luxe-beige border border-luxe-border rounded-2xl p-4 flex items-start gap-3">
        <ShieldCheck
          className="h-5 w-5 text-luxe-green shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            Secure Payments
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            All orders must be paid for before delivery. Payments are processed
            securely through Paystack. Bliss Wear never asks for or stores your
            card number or CVV.
          </p>
        </div>
      </section>

      {/* Help CTA */}
      <section className="mt-8 bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Need to Start a Return?
        </h2>
        <p className="text-xs text-luxe-muted mt-1">
          Chat with customer care on WhatsApp with your order reference and
          details.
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