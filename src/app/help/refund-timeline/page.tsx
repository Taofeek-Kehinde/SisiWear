// src/app/help/refund-timeline/page.tsx

import React from "react";
import Link from "next/link";
import {
  Clock,
  CheckCircle2,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  MessageCircle,
  ArrowLeft,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "Returns & Refund Timeline | Bliss Wear",
  description:
    "Understand the refund timeline and review process after a return is approved on Bliss Wear.",
};

const timelineSteps = [
  {
    icon: MessageCircle,
    title: "Return Request Received",
    time: "Day 0",
    body: "You contact customer care on WhatsApp with your order reference, photos and reason for return. Your request is logged for review.",
  },
  {
    icon: RefreshCw,
    title: "Review & Approval",
    time: "Within 24 to 48 hours",
    body: "Our team reviews the item condition, photos and order details. You are notified whether the return is approved or declined.",
  },
  {
    icon: CheckCircle2,
    title: "Item Inspection / Pickup",
    time: "1 to 3 working days",
    body: "If approved, you follow the return instructions provided. Once the item is received and inspected, the exchange or refund is finalized.",
  },
  {
    icon: CreditCard,
    title: "Refund Processing",
    time: "3 to 7 working days",
    body: "Approved refunds are sent back through the original payment method (Paystack or bank transfer used at checkout). Delivery fees are not refunded for change-of-mind returns.",
  },
];

export default function RefundTimelinePage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I want to check my refund status."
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
          Returns &amp; Refund Timeline
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          How long each step takes after you request a return on Bliss Wear.
        </p>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        {timelineSteps.map(({ icon: Icon, title, time, body }) => (
          <section
            key={title}
            className="bg-white border border-luxe-border rounded-2xl p-4 flex items-start gap-3"
          >
            <div className="h-9 w-9 rounded-full bg-luxe-pink-soft flex items-center justify-center shrink-0">
              <Icon className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="text-sm font-bold text-luxe-ink">{title}</h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-luxe-gold">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{time}</span>
                </span>
              </div>
              <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
                {body}
              </p>
            </div>
          </section>
        ))}
      </div>

      {/* Important note */}
      <section className="mt-6 bg-luxe-beige border border-luxe-border rounded-2xl p-4 flex items-start gap-3">
        <ShieldCheck
          className="h-5 w-5 text-luxe-green shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            Important Refund Notes
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            All orders must be paid for before delivery. Refunds are only
            processed after a return is approved and the item has been
            inspected. Your bank may take additional days to reflect the refund
            after it is sent from our side.
          </p>
        </div>
      </section>

      {/* Help CTA */}
      <section className="mt-8 bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Check Your Refund Status
        </h2>
        <p className="text-xs text-luxe-muted mt-1">
          Chat with customer care on WhatsApp with your order reference.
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