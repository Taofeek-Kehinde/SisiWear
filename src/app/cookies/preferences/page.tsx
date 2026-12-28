// src/app/cookies/preferences/page.tsx

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Settings,
  Lock,
  ArrowLeft,
  CheckCircle2,
  Info,
  ShieldCheck,
} from "lucide-react";

interface PrefState {
  essential: boolean;
  recentlyViewed: boolean;
}

export default function CookiePreferencesPage() {
  const [prefs, setPrefs] = useState<PrefState>({
    essential: true,
    recentlyViewed: true,
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("luxe_cookie_prefs");
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PrefState>;
        setPrefs({
          essential: true,
          recentlyViewed: parsed.recentlyViewed !== false,
        });
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSave = () => {
    try {
      window.localStorage.setItem(
        "luxe_cookie_prefs",
        JSON.stringify({
          essential: true,
          recentlyViewed: prefs.recentlyViewed,
        })
      );
      if (!prefs.recentlyViewed) {
        window.localStorage.removeItem("luxe_recently_viewed");
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-6 pb-16">
      <Link
        href="/cookies"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-luxe-pink hover:underline mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Cookie Notice</span>
      </Link>

      <div className="mb-6">
        <h1 className="font-script text-3xl sm:text-4xl text-luxe-pink">
          Cookie Preferences
        </h1>
        <p className="text-xs sm:text-sm text-luxe-muted mt-2">
          Choose which optional browser storage Bliss Wear may use on this device.
          Essential cookies are always active so your cart and login work.
        </p>
      </div>

      <div className="space-y-3">
        {/* Essential */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-9 w-9 rounded-full bg-luxe-pink-soft flex items-center justify-center shrink-0">
              <Lock className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-luxe-ink">
                Essential Cookies &amp; Storage
              </h2>
              <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
                Required for guest cart persistence, secure login sessions,
                checkout and security protection.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-luxe-green bg-luxe-pink-soft px-2.5 py-1 rounded-full shrink-0">
            Always Active
          </span>
        </section>

        {/* Functional / Recently Viewed */}
        <section className="bg-white border border-luxe-border rounded-2xl p-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-9 w-9 rounded-full bg-luxe-pink-soft flex items-center justify-center shrink-0">
              <Settings className="h-4 w-4 text-luxe-gold" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-luxe-ink">
                Recently Viewed &amp; Preferences
              </h2>
              <p className="text-xs text-luxe-muted mt-1 leading-relaxed">
                Allows Bliss Wear to remember products you recently clicked so
                they appear in the Recently Viewed section on this device.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={prefs.recentlyViewed}
            aria-label="Toggle recently viewed storage"
            onClick={() =>
              setPrefs((p) => ({
                ...p,
                recentlyViewed: !p.recentlyViewed,
              }))
            }
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 mt-1 ${
              prefs.recentlyViewed ? "bg-luxe-pink" : "bg-luxe-border"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200 ${
                prefs.recentlyViewed ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </section>

        {/* Info */}
        <section className="bg-luxe-beige border border-luxe-border rounded-2xl p-4 flex items-start gap-3">
          <Info
            className="h-5 w-5 text-luxe-gold shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-xs text-luxe-muted leading-relaxed">
            Bliss Wear does not use third-party advertising trackers. Turning off
            Recently Viewed does not affect completed orders or account access.
          </p>
        </section>
      </div>

      {/* Save button */}
      <div className="mt-5 flex items-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 bg-luxe-pink text-white text-xs font-semibold rounded-xl px-5 py-2.5 hover:bg-luxe-pink-dark transition-colors"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Save Preferences</span>
        </button>

        {saved ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-luxe-green">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Preferences saved on this device.</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}