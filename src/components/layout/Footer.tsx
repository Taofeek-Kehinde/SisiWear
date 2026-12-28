// src/components/layout/Footer.tsx

import React from "react";
import Link from "next/link";
import {
  CALL_TO_ORDER_NUMBERS,
  WHATSAPP_PRIMARY,
  WHATSAPP_SECONDARY,
} from "@/lib/constants";
import { CurrentYear } from "@/components/ui/CurrentYear";

const usefulLinks = [
  { label: "Service Center", href: "/help" },
  { label: "How to shop on Bliss Wear", href: "/help/how-to-shop" },
  { label: "Delivery options and timelines", href: "/help/delivery" },
  { label: "How to return a product", href: "/help/returns" },
  { label: "Report a Product", href: "/help/report" },
  { label: "Returns & Refund Timeline", href: "/help/refund-timeline" },
  { label: "Return Policy", href: "/help/return-policy" },
];

const privacyLinks = [
  { label: "Privacy Notice", href: "/privacy" },
  { label: "Cookie Notice", href: "/cookies" },
  { label: "Cookie Preferences", href: "/cookies/preferences" },
];

const aboutLinks = [
  { label: "About Bliss Wear", href: "/about" },
  { label: "Terms and Conditions", href: "/terms" },
  { label: "Payment Information", href: "/payment-info" },
  { label: "Official Stores", href: "/stores" },
  { label: "Flash Sales", href: "/flash-sales" },
];

export function Footer() {
  return (
    <footer className="w-full bg-luxe-ink text-white mt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Useful Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Useful Links
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              {usefulLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h4 className="text-xs font-bold uppercase tracking-wider text-white mt-6 mb-3">
              Contact Us
            </h4>
            <div className="space-y-1.5 text-xs text-gray-300">
              <p>Phone Number: {CALL_TO_ORDER_NUMBERS[0]}</p>
              <p>Phone Number: {CALL_TO_ORDER_NUMBERS[1]}</p>
              <p>WhatsApp: {WHATSAPP_PRIMARY}</p>
              <p>WhatsApp: {WHATSAPP_SECONDARY}</p>
            </div>
          </div>

          {/* Column 2: About & Privacy */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              About Bliss Wear
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              {aboutLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h4 className="text-xs font-bold uppercase tracking-wider text-white mt-6 mb-3">
              Privacy
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              {privacyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Payment Methods (text only) */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Payment Methods
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>Paystack (Card, Transfer, USSD)</li>
              <li>Flutterwave</li>
              <li>Pay Before Delivery</li>
            </ul>
          </div>

          {/* Column 4: Delivery & Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Delivery & Support
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>Nationwide Delivery</li>
              <li>Lagos Same-Day</li>
              <li>Easy Returns & Exchange</li>
              <li>Customer Care on WhatsApp</li>
            </ul>
          </div>
        </div>

        {/* Bottom strip */}
        <div className="border-t border-gray-600 mt-8 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-gray-400">
          <p>
            &copy; <CurrentYear /> Bliss Wear. All rights reserved.
          </p>
          <p className="text-gray-500">
            Hair, Wigs, Shoes, Bags, Makeup &amp; Beauty Store in Lagos
          </p>
        </div>
      </div>
    </footer>
  );
}