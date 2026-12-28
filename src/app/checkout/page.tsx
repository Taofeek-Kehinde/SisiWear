// src/app/checkout/page.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Truck,
  CreditCard,
  MessageCircle,
  CheckCircle2,
  AlertTriangle,
  Landmark,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { useCartStore } from "@/store/cartStore";
import {
  mergeGuestCartToAccount,
  getGuestTokenFromCookie,
} from "@/lib/cart-merge";
import { AuthModal } from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  DEFAULT_DELIVERY_FEE,
  WHATSAPP_PRIMARY,
} from "@/lib/constants";
import { formatNaira, buildWhatsAppUrl } from "@/lib/format";
import { clsx } from "clsx";

type PaymentMethod = "paystack" | "bank_transfer";

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
  "FCT - Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina",
  "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo",
  "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

function generateOrderReference(): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `LXH-${Date.now()}-${random}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const isHydrated = useCartStore((s) => s.isHydrated);
  const clearCart = useCartStore((s) => s.clearCart);

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [authOpen, setAuthOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [state, setState] = useState("Lagos");
  const [deliveryMethod, setDeliveryMethod] = useState("Standard Delivery");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("paystack");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [awaitingTransfer, setAwaitingTransfer] = useState(false);

  // Check auth on mount
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setCheckingAuth(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserId(session?.user?.id ?? null);
      setUserEmail(session?.user?.email ?? "");
      setCheckingAuth(false);
    });
  }, []);

    useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("reference");
    if (ref) {
      setOrderRef(ref);
      setAwaitingTransfer(false);
      clearCart();
    }
  }, [clearCart]);


    // Handle Paystack redirect return (?reference=LXH-...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("reference");
    if (ref) {
      setOrderRef(ref);
      setAwaitingTransfer(false);
      clearCart();
    }
  }, [clearCart]);
  
  // Merge guest cart on login
  useEffect(() => {
    if (!userId || items.length === 0) return;
    const guestToken = getGuestTokenFromCookie();
    mergeGuestCartToAccount(items, guestToken);
  }, [userId, items]);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.qty, 0),
    [items]
  );

  const hasOutOfStock = items.some((i) => i.stock <= 0);
  const deliveryFee = items.length === 0 ? 0 : DEFAULT_DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!userId) {
      setAuthOpen(true);
      return;
    }

    if (items.length === 0) {
      setErrorMessage("Your cart is empty.");
      return;
    }

    if (hasOutOfStock) {
      setErrorMessage("Please remove out-of-stock items before checking out.");
      return;
    }

    if (!fullName.trim() || !phone.trim() || !address.trim() || !state) {
      setErrorMessage("Please complete all delivery details.");
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setErrorMessage("Service temporarily unavailable. Please try again.");
      return;
    }

    setSubmitting(true);
    const reference = generateOrderReference();

    try {
      // 1. Atomic order creation (locks stock for 30 minutes, prevents overselling)
      const { data, error } = await supabase.rpc("create_order", {
        p_user_id: userId,
        p_order_reference: reference,
        p_full_name: fullName.trim(),
        p_phone: phone.trim(),
        p_address: address.trim(),
        p_state: state,
        p_delivery_method: deliveryMethod,
        p_payment_method: paymentMethod,
        p_subtotal: subtotal,
        p_delivery_fee: deliveryFee,
        p_total: total,
        p_items: items.map((i) => ({
          variant_id: i.variant_id,
          qty: i.qty,
        })),
      });

      if (error) {
        const msg = error.message ?? "";
        setErrorMessage(
          msg.includes("OUT_OF_STOCK")
            ? "One or more items just sold out. Please review your cart and remove unavailable items."
            : msg.includes("UNAUTHORIZED")
            ? "Please sign in again to place your order."
            : "Could not place order right now. Please try again."
        );
        setSubmitting(false);
        return;
      }

      const createdReference =
        (data as { order_reference?: string } | null)?.order_reference ??
        reference;

      // 2. Paystack redirect if chosen
      if (paymentMethod === "paystack") {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.access_token) {
          setErrorMessage("Session expired. Please sign in again.");
          setSubmitting(false);
          return;
        }

        const initRes = await fetch("/api/payments/paystack/initialize", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            order_reference: createdReference,
            email: userEmail || session.user.email,
          }),
        });

        const initJson = (await initRes.json().catch(() => null)) as
          | { authorization_url?: string; error?: string }
          | null;

        if (!initRes.ok || !initJson?.authorization_url) {
          setErrorMessage(
            initJson?.error ??
              "Order created, but payment could not start. Please check your Account page."
          );
          setSubmitting(false);
          return;
        }

        clearCart();
        window.location.href = initJson.authorization_url;
        return;
      }

      // 3. Bank transfer: keep cart until verified, show reference screen
      setOrderRef(createdReference);
      setAwaitingTransfer(true);
      clearCart();
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isHydrated || checkingAuth) {
    return (
      <div className="max-w-3xl mx-auto px-3 sm:px-4 py-8">
        <div className="h-8 w-48 luxe-shimmer rounded mb-4" />
        <div className="h-64 w-full luxe-shimmer rounded-2xl" />
      </div>
    );
  }

  // Order confirmation screen (Bank Transfer or callback return)
  if (orderRef) {
    const waUrl = buildWhatsAppUrl(
      WHATSAPP_PRIMARY,
      `Hello Bliss Wear, I just placed an order. Reference: ${orderRef}`
    );

    return (
      <div className="max-w-xl mx-auto px-3 sm:px-4 py-10">
        <div className="bg-white border border-luxe-border rounded-2xl p-6 text-center">
          <CheckCircle2
            className="h-12 w-12 text-luxe-green mx-auto"
            aria-hidden="true"
          />
          <h1 className="font-script text-3xl text-luxe-pink mt-3">
            Order Created
          </h1>
          <p className="text-xs text-luxe-muted mt-2">
            Your order reference is:
          </p>
          <p className="text-sm font-extrabold text-luxe-ink mt-1">
            {orderRef}
          </p>

          {awaitingTransfer ? (
            <p className="text-xs text-luxe-muted mt-3 leading-relaxed">
              Please complete your bank transfer and send your payment proof to
              customer care on WhatsApp. Your items are reserved for 30 minutes
              while payment is confirmed.
            </p>
          ) : (
            <p className="text-xs text-luxe-muted mt-3 leading-relaxed">
              Complete payment on Paystack to confirm your order. If you have
              already paid, customer care will confirm it shortly.
            </p>
          )}

          <div className="mt-5 space-y-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full bg-luxe-pink text-white text-sm font-semibold rounded-xl py-3 hover:bg-luxe-pink-dark"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Notify Customer Care on WhatsApp</span>
            </a>

            <Link href="/category/all">
              <Button variant="outline" fullWidth>
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-3 sm:px-4 py-10">
        <EmptyState
          title="Nothing to checkout"
          description="Add items to your cart first."
          action={
            <Link href="/category/all">
              <Button>Shop Now</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 pb-16">
      <h1 className="font-script text-3xl text-luxe-pink mb-4">Checkout</h1>

      {!userId ? (
        <div className="bg-luxe-pink-soft border border-luxe-border rounded-2xl p-4 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-luxe-ink">
              Login or Sign Up to complete your order
            </p>
            <p className="text-xs text-luxe-muted mt-1">
              Your cart items are saved and will remain after you sign in.
            </p>
          </div>
          <Button onClick={() => setAuthOpen(true)}>Login / Sign Up</Button>
        </div>
      ) : null}

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start"
      >
        {/* Left: Delivery + Payment */}
        <div className="lg:col-span-2 space-y-5">
          <section className="bg-white border border-luxe-border rounded-2xl p-4">
            <h2 className="text-sm font-bold text-luxe-ink mb-3 flex items-center gap-2">
              <Truck className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
              <span>Delivery Details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-luxe-ink mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full text-xs rounded-xl border border-luxe-border bg-luxe-cream px-3 py-2.5 outline-none focus:border-luxe-pink text-luxe-ink"
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-luxe-ink mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs rounded-xl border border-luxe-border bg-luxe-cream px-3 py-2.5 outline-none focus:border-luxe-pink text-luxe-ink"
                  placeholder="e.g. 08119825334"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-luxe-ink mb-1">
                  State
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full text-xs rounded-xl border border-luxe-border bg-luxe-cream px-3 py-2.5 outline-none focus:border-luxe-pink text-luxe-ink"
                >
                  {NIGERIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-luxe-ink mb-1">
                  Delivery Address
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full text-xs rounded-xl border border-luxe-border bg-luxe-cream px-3 py-2.5 outline-none focus:border-luxe-pink text-luxe-ink"
                  placeholder="House number, street, area, landmark"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-luxe-ink mb-1">
                  Delivery Method
                </label>
                <select
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                  className="w-full text-xs rounded-xl border border-luxe-border bg-luxe-cream px-3 py-2.5 outline-none focus:border-luxe-pink text-luxe-ink"
                >
                  <option value="Standard Delivery">Standard Delivery</option>
                  <option value="Lagos Same-Day">Lagos Same-Day</option>
                  <option value="Pickup Station">Pickup Station</option>
                </select>
              </div>
            </div>
          </section>

          <section className="bg-white border border-luxe-border rounded-2xl p-4">
            <h2 className="text-sm font-bold text-luxe-ink mb-1 flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-luxe-pink" aria-hidden="true" />
              <span>Pay Before Delivery</span>
            </h2>
            <p className="text-[11px] text-luxe-muted mb-3">
              Orders are confirmed and dispatched only after payment is
              verified.
            </p>

            <div className="space-y-2">
              <label
                className={clsx(
                  "flex items-start gap-2 border rounded-xl p-3 cursor-pointer transition-colors",
                  paymentMethod === "paystack"
                    ? "border-luxe-pink bg-luxe-pink-soft"
                    : "border-luxe-border bg-white hover:border-luxe-pink"
                )}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "paystack"}
                  onChange={() => setPaymentMethod("paystack")}
                  className="mt-0.5 accent-[#8E2A4A]"
                />
                <div>
                  <p className="text-xs font-bold text-luxe-ink">
                    Paystack (Card, Bank Transfer, USSD)
                  </p>
                  <p className="text-[11px] text-luxe-muted">
                    You will be redirected to Paystack&apos;s secure page to
                    complete payment.
                  </p>
                </div>
              </label>

              <label
                className={clsx(
                  "flex items-start gap-2 border rounded-xl p-3 cursor-pointer transition-colors",
                  paymentMethod === "bank_transfer"
                    ? "border-luxe-pink bg-luxe-pink-soft"
                    : "border-luxe-border bg-white hover:border-luxe-pink"
                )}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "bank_transfer"}
                  onChange={() => setPaymentMethod("bank_transfer")}
                  className="mt-0.5 accent-[#8E2A4A]"
                />
                <div>
                  <p className="text-xs font-bold text-luxe-ink">
                    Bank Transfer
                  </p>
                  <p className="text-[11px] text-luxe-muted">
                    Send your transfer and share proof with customer care on
                    WhatsApp for confirmation.
                  </p>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Right: Summary */}
        <aside className="bg-white border border-luxe-border rounded-2xl p-4 sticky top-20">
          <h2 className="text-sm font-bold text-luxe-ink uppercase tracking-wide">
            Order Summary
          </h2>

          <ul className="mt-3 space-y-2 max-h-56 overflow-y-auto pr-1">
            {items.map((item) => (
              <li
                key={item.variant_id}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="text-luxe-ink truncate">
                  {item.name} x{item.qty}
                </span>
                <span className="font-semibold text-luxe-ink shrink-0">
                  {formatNaira(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-luxe-border mt-3 pt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-luxe-muted">Subtotal</span>
              <span className="font-semibold">{formatNaira(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-luxe-muted">Delivery</span>
              <span className="font-semibold">
                {formatNaira(deliveryFee)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-luxe-border pt-2">
              <span className="font-bold text-luxe-ink">Total</span>
              <span className="text-base font-extrabold text-luxe-ink">
                {formatNaira(total)}
              </span>
            </div>
          </div>

          {hasOutOfStock ? (
            <div className="flex items-start gap-2 mt-3 text-[11px] text-luxe-red">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Remove out-of-stock items from your cart before paying.</span>
            </div>
          ) : null}

          {errorMessage ? (
            <p className="text-[11px] text-luxe-red mt-3">{errorMessage}</p>
          ) : null}

          <div className="mt-4">
            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={submitting}
              disabled={hasOutOfStock || !userId}
            >
              Place Order ({formatNaira(total)})
            </Button>
          </div>

          <div className="flex items-center gap-1.5 mt-3 text-[11px] text-luxe-muted">
            <ShieldCheck
              className="h-4 w-4 text-luxe-green shrink-0"
              aria-hidden="true"
            />
            <span>
              Card payments are processed securely by Paystack. We never store
              card numbers.
            </span>
          </div>
        </aside>
      </form>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => {
          setAuthOpen(false);
          const supabase = getSupabase();
          supabase?.auth.getSession().then(({ data: { session } }) => {
            setUserId(session?.user?.id ?? null);
            setUserEmail(session?.user?.email ?? "");
          });
        }}
      />
    </div>
  );
}