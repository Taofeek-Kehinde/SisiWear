// src/components/auth/AuthModal.tsx

"use client";

import React, { useState } from "react";
import { X, Mail, Lock } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { mergeGuestCartToAccount, getGuestTokenFromCookie } from "@/lib/cart-merge";
import { useCartStore } from "@/store/cartStore";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialMode?: "login" | "signup";
}

const GENERIC_MESSAGE =
  "If an account matches these details, check your email for next steps.";

export function AuthModal({
  open,
  onClose,
  onSuccess,
  initialMode = "login",
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const items = useCartStore((s) => s.items);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const supabase = getSupabase();
    if (!supabase) {
      setMessage("Service temporarily unavailable. Please try again shortly.");
      return;
    }

    setSubmitting(true);

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) {
          // Generic message to avoid account enumeration
          setMessage(GENERIC_MESSAGE);
        } else {
          setMessage(GENERIC_MESSAGE);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setMessage(GENERIC_MESSAGE);
        }
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        const guestToken = getGuestTokenFromCookie();
        await mergeGuestCartToAccount(items, guestToken);
        onSuccess?.();
        onClose();
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-luxe-border w-full max-w-sm p-5 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 p-1 rounded-lg hover:bg-luxe-pink-soft text-luxe-muted"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <h2 className="font-script text-2xl text-luxe-pink text-center">
          {mode === "login" ? "Welcome Back" : "Create Account"}
        </h2>
        <p className="text-[11px] text-luxe-muted text-center mt-1">
          {mode === "login"
            ? "Login to complete your order and keep your cart."
            : "Sign up to save your cart, wishlist, and track orders."}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-luxe-ink mb-1">
              Email
            </label>
            <div className="flex items-center border border-luxe-border rounded-xl px-3 py-2 bg-luxe-cream focus-within:border-luxe-pink">
              <Mail className="h-4 w-4 text-luxe-muted mr-2" aria-hidden="true" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-transparent text-xs outline-none text-luxe-ink"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-luxe-ink mb-1">
              Password
            </label>
            <div className="flex items-center border border-luxe-border rounded-xl px-3 py-2 bg-luxe-cream focus-within:border-luxe-pink">
              <Lock className="h-4 w-4 text-luxe-muted mr-2" aria-hidden="true" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 bg-transparent text-xs outline-none text-luxe-ink"
                placeholder="Minimum 6 characters"
              />
            </div>
          </div>

          {message ? (
            <p className="text-[11px] text-luxe-pink">{message}</p>
          ) : null}

          <Button type="submit" fullWidth loading={submitting}>
            {mode === "login" ? "Login" : "Sign Up"}
          </Button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode((m) => (m === "login" ? "signup" : "login"));
            setMessage(null);
          }}
          className="w-full text-center text-[11px] text-luxe-pink font-semibold mt-3 hover:underline"
        >
          {mode === "login"
            ? "Don't have an account? Sign up"
            : "Already have an account? Login"}
        </button>
      </div>
    </div>
  );
}