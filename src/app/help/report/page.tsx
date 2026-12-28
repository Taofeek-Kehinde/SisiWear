// src/app/help/report/page.tsx

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  MessageCircle,
  ArrowLeft,
  ShieldAlert,
  Camera,
  Store,
  Flag,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "Report a Product | Bliss Wear",
  description:
    "How to report a faulty product, wrong item, expired item, prohibited listing or seller issue on Bliss Wear.",
};

const reportReasons = [
  {
    icon: AlertTriangle,
    title: "Faulty or Damaged Item",
    body: "The product arrived damaged, defective, expired, or not working as described.",
  },
  {
    icon: Flag,
    title: "Wrong or Missing Item",
    body: "You received a different item, wrong size/color variant, or part of your order is missing.",
  },
  {
    icon: ShieldAlert,
    title: "Prohibited or Counterfeit Product",
    body: "Report suspected fake, unsafe, expired, or prohibited items listed on the store.",
  },
  {
    icon: Store,
    title: "Store or Seller Issue",
    body: "Report a store that misrepresented a product, refused support, or violated Bliss Wear rules.",
  },
];

const whatToInclude = [
  "Your order reference number (e.g. LXH-...)",
  "Product name and store name",
  "Clear photos or a short video showing the issue",
  "A brief description of what went wrong",
  "Your preferred resolution: replacement, exchange, or refund review",
];

export default function ReportProductPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I want to report a product issue."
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
          Report a Product
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          Help us keep Bliss Wear safe and reliable. Report any product or store
          issue directly to customer care.
        </p>
      </div>

      {/* Report reasons */}
      <section className="mb-6">
        <h2 className="text-sm font-bold text-luxe-ink mb-3">
          What You Can Report
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {reportReasons.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="bg-white border border-luxe-border rounded-2xl p-4 flex items-start gap-3"
            >
              <div className="h-9 w-9 rounded-full bg-luxe-pink-soft flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-luxe-ink">{title}</h3>
                <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
                  {body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* What to include */}
      <section className="bg-white border border-luxe-border rounded-2xl p-4 mb-5">
        <div className="flex items-center gap-2 mb-2">
          <Camera className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
          <h2 className="text-sm font-bold text-luxe-ink">
            What to Include in Your Report
          </h2>
        </div>
        <ul className="space-y-1.5 text-xs text-luxe-muted list-disc pl-4">
          {whatToInclude.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Safety note */}
      <section className="bg-luxe-beige border border-luxe-border rounded-2xl p-4 flex items-start gap-3 mb-8">
        <ShieldAlert
          className="h-5 w-5 text-luxe-red shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            Never Share Sensitive Card Details
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            Bliss Wear customer care will never ask for your full card number,
            CVV or bank password on WhatsApp. Payments are processed securely
            through Paystack before delivery.
          </p>
        </div>
      </section>

      {/* Help CTA */}
      <section className="bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Submit Your Report
        </h2>
        <p className="text-xs text-luxe-muted mt-1">
          Chat with customer care on WhatsApp and send your order reference,
          photos and details.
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