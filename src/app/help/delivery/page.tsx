// src/app/help/delivery/page.tsx

import React from "react";
import Link from "next/link";
import {
  Truck,
  Clock,
  MapPin,
  PackageCheck,
  ShieldCheck,
  MessageCircle,
  ArrowLeft,
} from "lucide-react";
import {
  DEFAULT_DELIVERY_FEE,
  WHATSAPP_PRIMARY,
} from "@/lib/constants";
import { formatNaira, buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "Delivery Options and Timelines | Bliss Wear",
  description:
    "Delivery options, timelines and fees for Bliss Wear orders across Nigeria.",
};

const deliveryOptions = [
  {
    icon: Clock,
    title: "Lagos Same-Day Delivery",
    body: "Orders placed within Lagos before the daily cut-off can be delivered the same day after payment is confirmed. Availability depends on your location and product stock.",
  },
  {
    icon: Truck,
    title: "Standard Nationwide Delivery",
    body: "We deliver to all 36 states and the FCT. Standard delivery timelines depend on your state and usually range from 1 to 5 working days after payment is confirmed.",
  },
  {
    icon: MapPin,
    title: "Pickup Station",
    body: "Select Pickup Station at checkout where available. You will be notified when your order arrives at the pickup point for collection.",
  },
  {
    icon: PackageCheck,
    title: "Order Confirmation",
    body: "You receive an order reference after checkout. Customer care may contact you on WhatsApp to confirm your delivery details before dispatch.",
  },
];

export default function DeliveryHelpPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I need help with delivery for my order."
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
          Delivery Options and Timelines
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          How Bliss Wear delivers your beauty, hair and fashion orders across
          Nigeria.
        </p>
      </div>

      {/* Delivery fee summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <div className="bg-white border border-luxe-border rounded-2xl p-4">
          <p className="text-xs font-semibold text-luxe-muted">
            Standard Delivery Fee
          </p>
          <p className="text-lg font-extrabold text-luxe-ink mt-1">
            {formatNaira(DEFAULT_DELIVERY_FEE)}
          </p>
          <p className="text-[11px] text-luxe-muted mt-1">
            A delivery fee is added to your product subtotal at checkout for
            every order. Delivery is not free.
          </p>
        </div>

        <div className="bg-white border border-luxe-border rounded-2xl p-4">
          <p className="text-xs font-semibold text-luxe-muted">
            Payment Before Delivery
          </p>
          <p className="text-lg font-extrabold text-luxe-ink mt-1">
            Confirmed First
          </p>
          <p className="text-[11px] text-luxe-muted mt-1">
            Orders are processed and dispatched only after payment is
            confirmed.
          </p>
        </div>
      </section>

      {/* Options */}
      <div className="space-y-4">
        {deliveryOptions.map(({ icon: Icon, title, body }) => (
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

      {/* Payment / safety note */}
      <section className="mt-5 bg-luxe-beige border border-luxe-border rounded-2xl p-4 flex items-start gap-3">
        <ShieldCheck
          className="h-5 w-5 text-luxe-green shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            Pay Before Delivery
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            All orders must be paid for before delivery. Payment is made
            securely through Paystack or bank transfer at checkout. Card
            details are never stored on Bliss Wear.
          </p>
        </div>
      </section>

      {/* Help CTA */}
      <section className="mt-8 bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Need delivery help?
        </h2>
        <p className="text-xs text-luxe-muted mt-1">
          Chat with customer care on WhatsApp with your order reference for
          delivery updates.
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