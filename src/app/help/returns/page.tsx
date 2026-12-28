// src/app/help/returns/page.tsx

import React from "react";
import Link from "next/link";
import {
  RefreshCw,
  PackageCheck,
  AlertTriangle,
  Clock,
  ShieldCheck,
  MessageCircle,
  ArrowLeft,
  ClipboardList,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "How to Return a Product | Bliss Wear",
  description:
    "Step-by-step guide on how to request a return or exchange for eligible items on Bliss Wear.",
};

const steps = [
  {
    icon: ClipboardList,
    title: "1. Check Eligibility",
    body: "Returns are accepted for eligible items within 48 hours of delivery. Items must be unused, in their original packaging, and in the same condition they were received. For hygiene reasons, underwear, opened cosmetics, lashes and pierced jewellery cannot be returned unless faulty.",
  },
  {
    icon: MessageCircle,
    title: "2. Contact Customer Care",
    body: "Message customer care on WhatsApp with your order reference number, the product name, and clear photos or a short video showing the issue. Do not send the item back without contacting us first.",
  },
  {
    icon: PackageCheck,
    title: "3. Approval & Return Instructions",
    body: "Once your request is reviewed, customer care will confirm whether the return is approved and share the return address or pickup instructions. Unapproved returns may not be accepted.",
  },
  {
    icon: RefreshCw,
    title: "4. Exchange or Refund",
    body: "If the item is confirmed faulty or incorrect, we will arrange an exchange where stock is available or issue a refund to your original payment method. Delivery fees are non-refundable unless the error was on our side.",
  },
];

const notAccepted = [
  "Items returned after 48 hours of delivery",
  "Used, worn, washed or damaged items caused by the customer",
  "Opened makeup, skincare, perfume or cosmetics",
  "Underwear, shapewear, lashes and pierced jewellery (unless faulty)",
  "Wigs or hair bundles that have been cut, coloured, installed or altered",
  "Items without original packaging or missing accessories",
];

export default function ReturnsHelpPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I want to request a return for my order."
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
          How to Return a Product
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          Follow these steps if you received a faulty, damaged or wrong item.
        </p>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {steps.map(({ icon: Icon, title, body }) => (
          <section
            key={title}
            className="bg-white border border-luxe-border rounded-2xl p-4 flex items-start gap-3"
          >
            <div className="h-9 w-9 rounded-full bg-luxe-pink-soft flex items-center justify-center shrink-0">
              <Icon className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-luxe-ink">{title}</h2>
              <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
                {body}
              </p>
            </div>
          </section>
        ))}
      </div>

      {/* Not accepted */}
      <section className="mt-6 bg-white border border-luxe-border rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle
            className="h-4 w-4 text-luxe-red"
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold text-luxe-ink">
            Items That Cannot Be Returned
          </h2>
        </div>
        <ul className="space-y-1.5 text-xs text-luxe-muted list-disc pl-4">
          {notAccepted.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Delivery / payment reminder */}
      <section className="mt-5 bg-luxe-beige border border-luxe-border rounded-2xl p-4 flex items-start gap-3">
        <ShieldCheck
          className="h-5 w-5 text-luxe-green shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            Important Notes
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            All orders must be paid for before delivery. If your return is
            approved because of a faulty or wrong item, our team will guide you
            on the exchange or refund process. Delivery fees are not refunded
            for change-of-mind returns.
          </p>
        </div>
      </section>

      {/* Help CTA */}
      <section className="mt-8 bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Start a Return Request
        </h2>
        <p className="text-xs text-luxe-muted mt-1">
          Have your order reference ready and chat with customer care on
          WhatsApp.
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