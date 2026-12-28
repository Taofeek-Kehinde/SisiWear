import React from "react";
import Link from "next/link";
import {
  MessageCircle,
  Phone,
  Truck,
  RefreshCw,
  ShieldCheck,
  HelpCircle,
  ArrowRight,
} from "lucide-react";
import {
  CALL_TO_ORDER_NUMBERS,
  WHATSAPP_PRIMARY,
  WHATSAPP_SECONDARY,
} from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "Help & Customer Care | Bliss Wear",
  description:
    "Contact Bliss Wear customer care on WhatsApp or phone for orders, delivery, returns and product questions.",
};

const helpTopics = [
  {
    icon: Truck,
    title: "Delivery & Timelines",
    description:
      "Nationwide delivery across Nigeria. Lagos same-day options available. A ₦5,000 delivery fee applies to every order.",
  },
  {
    icon: RefreshCw,
    title: "Returns & Exchange",
    description:
      "Easy exchange for eligible items. Contact customer care on WhatsApp with your order reference to start a return.",
  },
  {
    icon: ShieldCheck,
    title: "Payments & Security",
    description:
      "Pay Before Delivery with Paystack (Card, Transfer, USSD) or Flutterwave. We never store card numbers.",
  },
  {
    icon: HelpCircle,
    title: "How to Order",
    description:
      "Browse products, add to cart as a guest, then login or sign up at checkout. Your cart stays saved.",
  },
];

export default function HelpPage() {
  const primaryWhatsAppUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I need help with an order or product."
  );
  const secondaryWhatsAppUrl = buildWhatsAppUrl(
    WHATSAPP_SECONDARY,
    "Hello Bliss Wear, I need help with an order or product."
  );

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 pb-16">
      <div className="text-center mb-8">
        <h1 className="font-script text-3xl sm:text-4xl text-luxe-pink">
          Help & Customer Care
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2 max-w-lg mx-auto">
          Chat with us on WhatsApp, call to order, or read answers to common
          questions about shopping on Bliss Wear.
        </p>
      </div>

      {/* WhatsApp Chat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="bg-white border border-luxe-border rounded-2xl p-5 flex flex-col">
          <div className="h-10 w-10 rounded-full bg-luxe-pink-soft flex items-center justify-center mb-3">
            <MessageCircle className="h-5 w-5 text-luxe-pink" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-bold text-luxe-ink">
            WhatsApp Customer Care (Line 1)
          </h2>
          <p className="text-xs text-luxe-muted mt-1">
            Fastest way to reach us for product questions, stock checks, order
            updates and delivery help.
          </p>
          <p className="text-xs font-semibold text-luxe-ink mt-2">
            {WHATSAPP_PRIMARY}
          </p>

          <a
            href={primaryWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center justify-center gap-2 w-full bg-luxe-pink text-white text-xs font-semibold rounded-xl py-2.5 hover:bg-luxe-pink-dark transition-colors"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>

        <div className="bg-white border border-luxe-border rounded-2xl p-5 flex flex-col">
          <div className="h-10 w-10 rounded-full bg-luxe-gold-soft flex items-center justify-center mb-3">
            <MessageCircle className="h-5 w-5 text-luxe-gold" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-bold text-luxe-ink">
            WhatsApp Customer Care (Line 2)
          </h2>
          <p className="text-xs text-luxe-muted mt-1">
            Backup WhatsApp line for urgent checkout or payment confirmation
            questions.
          </p>
          <p className="text-xs font-semibold text-luxe-ink mt-2">
            {WHATSAPP_SECONDARY}
          </p>

          <a
            href={secondaryWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center justify-center gap-2 w-full bg-luxe-gold text-white text-xs font-semibold rounded-xl py-2.5 hover:bg-[#B3913F] transition-colors"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </section>

      {/* Call to order */}
      <section className="bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Phone className="h-5 w-5 text-luxe-pink" aria-hidden="true" />
          <h2 className="text-sm font-bold text-luxe-ink">Call to Order</h2>
        </div>
        <p className="text-xs text-luxe-muted">
          Prefer to place your order by phone? Call our customer care lines:
        </p>
        <div className="flex flex-wrap gap-3 mt-3">
          {CALL_TO_ORDER_NUMBERS.map((num) => (
            <a
              key={num}
              href={`tel:${num}`}
              className="inline-flex items-center gap-2 bg-white border border-luxe-border rounded-xl px-3 py-2 text-xs font-semibold text-luxe-ink hover:border-luxe-pink transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-luxe-pink" aria-hidden="true" />
              <span>{num}</span>
            </a>
          ))}
        </div>
      </section>

      {/* Help Topics */}
      <section className="mb-8">
        <h2 className="font-script text-2xl text-luxe-pink mb-3">
          Quick Help Topics
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {helpTopics.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="bg-white border border-luxe-border rounded-2xl p-4"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Icon className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
                <h3 className="text-xs font-bold text-luxe-ink">{title}</h3>
              </div>
              <p className="text-xs text-luxe-muted leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA back to shop */}
      <div className="text-center">
        <Link
          href="/category/all"
          className="inline-flex items-center gap-2 text-xs font-semibold text-luxe-pink hover:underline"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}