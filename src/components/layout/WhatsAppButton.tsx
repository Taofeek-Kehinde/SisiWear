// src/components/layout/WhatsAppButton.tsx

"use client";

import React, { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/format";
import { WHATSAPP_PRIMARY, WHATSAPP_SECONDARY } from "@/lib/constants";

export function WhatsAppButton() {
  const [open, setOpen] = useState(false);

  const primaryUrl = buildWhatsAppUrl(
    WHATSAPP_PRIMARY,
    "Hello Bliss Wear, I need help with a product."
  );
  const secondaryUrl = buildWhatsAppUrl(
    WHATSAPP_SECONDARY,
    "Hello Bliss Wear, I need help with a product."
  );

  return (
    <div className="fixed bottom-5 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="bg-white border border-luxe-border rounded-2xl shadow-lg p-3 w-64">
          <p className="text-xs font-semibold text-luxe-ink mb-2">
            Chat with Customer Care
          </p>
          <a
            href={primaryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center text-xs font-semibold bg-luxe-pink text-white rounded-lg py-2 mb-2 hover:bg-luxe-pink-dark"
          >
            WhatsApp {WHATSAPP_PRIMARY}
          </a>
          <a
            href={secondaryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center text-xs font-semibold bg-luxe-beige text-luxe-ink rounded-lg py-2 border border-luxe-border hover:border-luxe-pink"
          >
            WhatsApp {WHATSAPP_SECONDARY}
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Chat with customer care on WhatsApp"
        className="h-12 w-12 rounded-full bg-luxe-pink text-white shadow-lg flex items-center justify-center hover:bg-luxe-pink-dark transition-colors"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}