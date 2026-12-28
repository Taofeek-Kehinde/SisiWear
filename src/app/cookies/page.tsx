// src/app/cookies/page.tsx

import React from "react";
import Link from "next/link";
import {
  Cookie,
  ShieldCheck,
  Settings,
  ShoppingCart,
  Lock,
  MessageCircle,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "Cookie Notice | Bliss Wear",
  description:
    "Cookie Notice explaining how Bliss Wear uses cookies and browser storage for guest carts, login sessions and security.",
};

export default function CookiesPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I have a question about cookies."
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
          Cookie Notice
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          How Bliss Wear uses cookies and browser storage to keep your cart,
          account and shopping experience working properly.
        </p>
      </div>

      {/* Summary */}
      <section className="bg-luxe-pink-soft border border-luxe-border rounded-2xl p-4 mb-6 flex items-start gap-3">
        <Cookie className="h-5 w-5 text-luxe-pink shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-bold text-luxe-ink">
            Essential Cookies &amp; Storage Only
          </h2>
          <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
            Bliss Wear uses cookies and local browser storage that are necessary
            for guest cart persistence, login sessions and security. We do not
            use third-party advertising trackers.
          </p>
        </div>
      </section>

      {/* What cookies we use */}
      <div className="space-y-4">
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <ShoppingCart
              className="h-4 w-4 text-luxe-pink"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-luxe-ink">
              1. Guest Cart &amp; Session Cookies
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            When you browse as a guest, we set a secure HttpOnly cookie called{" "}
            <span className="font-semibold text-luxe-ink">luxe_guest_id</span>{" "}
            and use browser storage to remember items in your cart. This lets
            you add products before signing in, and keeps your cart merged into
            your account after login or signup.
          </p>
        </section>

        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="h-4 w-4 text-luxe-green" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              2. Authentication &amp; Security
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            When you log in, secure session tokens are stored so you stay signed
            in while shopping and can access your wishlist and order history.
            Security headers and session checks help protect your account.
          </p>
        </section>

        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Settings className="h-4 w-4 text-luxe-gold" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              3. Recently Viewed &amp; Preferences
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            Browser storage may remember products you recently viewed so you can
            easily find them again in the Recently Viewed section. No personal
            card details or sensitive payment information are stored in cookies
            or local storage.
          </p>
        </section>

        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck
              className="h-4 w-4 text-luxe-green"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-luxe-ink">
              4. Managing Cookies
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            You can control or clear cookies and browser storage in your browser
            settings. Clearing essential cookies may empty your guest cart or
            sign you out, but does not affect completed orders.
          </p>
          <div className="mt-3">
            <Link
              href="/cookies/preferences"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-luxe-pink hover:underline"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Cookie Preferences</span>
            </Link>
          </div>
        </section>
      </div>

      {/* Contact CTA */}
      <section className="mt-8 bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Questions About Cookies?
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