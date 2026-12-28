// src/app/help/how-to-shop/page.tsx

import React from "react";
import Link from "next/link";
import {
  Search,
  ShoppingCart,
  UserCheck,
  CreditCard,
  Truck,
  Clock,
  MessageCircle,
  ArrowLeft,
  ShieldCheck,
  Store,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "How to Shop on Bliss Wear | Bliss Wear",
  description:
    "Step-by-step guide on how to browse, add to cart as a guest, log in at checkout, pay before delivery with Paystack or Flutterwave, and track your order on Bliss Wear.",
};

const steps = [
  {
    icon: Search,
    title: "1. Browse as a Guest",
    body: "You do not need an account to explore Bliss Wear. Browse categories such as Hair, Underwear, Shoes, Bags, Eyelashes, Makeup, Nails, Skincare, Perfume, Hair Care & Tools and Accessories. Use the search bar for wigs, hair, shoes, bags and more.",
  },
  {
    icon: ShoppingCart,
    title: "2. Add to Cart Without Login",
    body: "Tap the add button on any in-stock product. Your cart is saved in your browser so you can keep shopping even before you register. Out-of-stock items cannot be added.",
  },
  {
    icon: UserCheck,
    title: "3. Sign Up or Login at Checkout",
    body: "When you are ready to buy, sign up or log in at checkout. Your guest cart items are merged into your account and stay in your cart, so nothing disappears.",
  },
  {
    icon: CreditCard,
    title: "4. Choose Payment Method",
    body: "Pay before delivery with Paystack (Card, Bank Transfer, USSD) or Flutterwave. Card details are processed securely by the payment provider and are never stored on Bliss Wear.",
  },
  {
    icon: Truck,
    title: "5. Delivery Details",
    body: "Enter your full name, phone number, state and delivery address. A ₦5,000 delivery fee is added to your product subtotal for every order. Lagos same-day and nationwide delivery options are available.",
  },
  {
    icon: Clock,
    title: "6. Stock Reservation",
    body: "When you check out the last available unit, it is reserved for 30 minutes while payment is confirmed. If payment is not completed within 30 minutes, the reservation expires and the item becomes available for other customers.",
  },
  {
    icon: ShieldCheck,
    title: "7. Order Confirmation & Tracking",
    body: "After placing your order, you will receive an order reference. You can track your orders from your Account page. Customer care can also assist you on WhatsApp using your reference.",
  },
];

export default function HowToShopPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I need help learning how to shop."
  );

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6 pb-16">
      {/* Back link */}
      <Link
        href="/help"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-luxe-pink hover:underline mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Help</span>
      </Link>

      <div className="mb-6">
        <h1 className="font-script text-3xl sm:text-4xl text-luxe-pink">
          How to Shop on Bliss Wear
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          Everything you need to know about browsing, cart, checkout, payment
          and delivery.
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

      {/* Multi-store note */}
      <section className="mt-5 bg-luxe-beige border border-luxe-border rounded-2xl p-4 flex items-start gap-3">
        <Store className="h-5 w-5 text-luxe-gold shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            Multiple Stores, Different Prices
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            Some products are sold by different stores at different prices.
            On the product page, select the option or store that suits you.
            Each store option shows its own price, old price and live stock.
          </p>
        </div>
      </section>

      {/* Need more help */}
      <section className="mt-8 bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Still need help?
        </h2>
        <p className="text-xs text-luxe-muted mt-1">
          Chat with Bliss Wear customer care on WhatsApp for order support,
          product questions or payment confirmation.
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