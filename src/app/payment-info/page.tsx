// src/app/payment-info/page.tsx

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CreditCard,
  Clock,
  Lock,
  MessageCircle,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "Payment Information | Bliss Wear",
  description:
    "Payment methods and security information for Bliss Wear orders. Pay securely before delivery via Paystack or bank transfer.",
};

export default function PaymentInfoPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I need help with payment for my order."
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
          Payment Information
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          How payments work on Bliss Wear and how we keep your payment details
          safe.
        </p>
      </div>

      {/* Pay Before Delivery highlight */}
      <section className="bg-luxe-pink-soft border border-luxe-border rounded-2xl p-4 mb-6 flex items-start gap-3">
        <Clock className="h-5 w-5 text-luxe-pink shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            Pay Before Delivery
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            All orders on Bliss Wear must be paid for before delivery. Orders are
            confirmed and dispatched only after payment is verified. Delivery
            fees apply to all orders and are calculated at checkout.
          </p>
        </div>
      </section>

      {/* Payment methods */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <CreditCard className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              Paystack (Card, Bank Transfer, USSD)
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            Pay securely through Paystack using your debit card, bank transfer
            or USSD. You are redirected to Paystack&apos;s secure payment page
            and the order is confirmed once payment is verified.
          </p>
        </section>

        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2
              className="h-4 w-4 text-luxe-green"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-luxe-ink">
              Bank Transfer
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            Direct bank transfer to the Bliss Wear account provided at checkout.
            Your order is confirmed after customer care verifies the transfer
            and sends your order reference.
          </p>
        </section>
      </div>

      {/* Security details */}
      <section className="bg-white border border-luxe-border rounded-2xl p-4 mb-5">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck
            className="h-4 w-4 text-luxe-green"
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold text-luxe-ink">
            How We Protect Your Payment
          </h2>
        </div>
        <ul className="space-y-2 text-xs text-luxe-muted list-disc pl-4">
          <li>
            Card details are entered only on the payment provider&apos;s secure
            page and are never stored on Bliss Wear.
          </li>
          <li>
            We never ask for your full card number, CVV, PIN or bank password
            on WhatsApp or phone.
          </li>
          <li>
            All connections use encrypted HTTPS.
          </li>
          <li>
            Customer care can only see your order reference and payment status,
            not your card details.
          </li>
        </ul>
      </section>

      {/* Stock reservation note */}
      <section className="bg-luxe-beige border border-luxe-border rounded-2xl p-4 flex items-start gap-3 mb-8">
        <Lock className="h-5 w-5 text-luxe-gold shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            30-Minute Stock Reservation
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            When you check out the last available unit of a product, it is
            reserved for 30 minutes while payment is completed. If payment is
            not confirmed within 30 minutes, the reservation expires and the
            item becomes available for other customers.
          </p>
        </div>
      </section>

      {/* Safety warning */}
      <section className="bg-white border border-luxe-border rounded-2xl p-4 flex items-start gap-3 mb-8">
        <AlertTriangle
          className="h-5 w-5 text-luxe-red shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            Beware of Fraudsters
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            Always confirm payment details through official Bliss Wear customer
            care numbers before sending money. If anyone contacts you asking for
            card details, OTP or bank password, do not share it.
          </p>
        </div>
      </section>

      {/* Help CTA */}
      <section className="bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Need Payment Help?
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