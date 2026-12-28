// src/app/privacy/page.tsx

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Eye,
  Database,
  Cookie,
  UserCheck,
  MessageCircle,
  ArrowLeft,
  Trash2,
} from "lucide-react";
import { WHATSAPP_PRIMARY } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata = {
  title: "Privacy Notice | Bliss Wear",
  description:
    "Privacy Notice explaining what data Bliss Wear collects, how it is used, how it is protected, and your rights.",
};

export default function PrivacyPage() {
  const whatsappUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I have a question about my privacy and data."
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
          Privacy Notice
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          This notice explains what information Bliss Wear collects when you shop,
          how we use it, and how we keep it safe.
        </p>
      </div>

      <div className="space-y-4">
        {/* 1. What we collect */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Database className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              1. Information We Collect
            </h2>
          </div>
          <ul className="space-y-2 text-xs text-luxe-muted list-disc pl-4">
            <li>
              Account details you provide: email, phone number and password
              (stored hashed).
            </li>
            <li>
              Order details: name, phone number, delivery address, state and
              order items.
            </li>
            <li>
              Guest session identifier stored in a secure cookie so your cart
              stays saved before and after login.
            </li>
            <li>
              Reviews and wishlist items you choose to submit or save.
            </li>
            <li>
              Basic technical logs needed to keep the platform secure and
              reliable.
            </li>
          </ul>
        </section>

        {/* 2. What we never store */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="h-4 w-4 text-luxe-green" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              2. What We Never Store
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            Bliss Wear never stores your full card number, CVV, PIN or bank
            password. Card payments are processed only on Paystack&apos;s secure
            payment page. Customer care will never ask for those details on
            WhatsApp or phone.
          </p>
        </section>

        {/* 3. How we use info */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              3. How We Use Your Information
            </h2>
          </div>
          <ul className="space-y-2 text-xs text-luxe-muted list-disc pl-4">
            <li>To process and deliver your orders and confirm payments.</li>
            <li>
              To keep your cart, wishlist and order history available when you
              sign in.
            </li>
            <li>
              To respond to customer care requests on WhatsApp, phone or email.
            </li>
            <li>
              To prevent fraud, protect accounts and keep the store secure.
            </li>
            <li>
              To improve product listings and store performance.
            </li>
          </ul>
        </section>

        {/* 4. Cookies */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Cookie className="h-4 w-4 text-luxe-gold" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              4. Cookies &amp; Guest Sessions
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            We use a secure HttpOnly guest cookie and browser storage so you can
            shop as a guest and keep your cart after signing in. We do not use
            your cart or guest identifier for unrelated advertising.
          </p>
        </section>

        {/* 5. Sharing */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <UserCheck className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              5. Sharing With Trusted Providers
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            We share only what is needed with trusted providers that help us run
            the store, such as payment processors (Paystack), image hosting
            (Cloudinary), database hosting and delivery partners. We do not sell
            your personal data.
          </p>
        </section>

        {/* 6. Security */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck
              className="h-4 w-4 text-luxe-green"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-luxe-ink">
              6. How We Protect Your Data
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            Passwords are hashed, connections are encrypted with HTTPS, database
            access is restricted and backed up automatically, and admin access
            is protected by two-factor authentication. Only authorised staff can
            access order information needed to support you.
          </p>
        </section>

        {/* 7. Your rights */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Trash2 className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            <h2 className="text-sm font-bold text-luxe-ink">
              7. Your Choices &amp; Rights
            </h2>
          </div>
          <p className="text-xs text-luxe-muted leading-relaxed">
            You can ask to update or delete your account information by
            contacting customer care. Some order records may be kept where
            required for legal, accounting or fraud-prevention reasons.
          </p>
        </section>
      </div>

      {/* Contact CTA */}
      <section className="mt-8 bg-luxe-pink-soft border border-luxe-border rounded-2xl p-5 text-center">
        <h2 className="font-script text-2xl text-luxe-pink">
          Privacy Questions?
        </h2>
        <p className="text-xs text-luxe-muted mt-1">
          Chat with Bliss Wear customer care on WhatsApp for privacy or data
          requests.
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