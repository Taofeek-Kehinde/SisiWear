// src/app/account/page.tsx

"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { User, Package, MapPin, Award, LogOut } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { AuthModal } from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatNaira, formatDate } from "@/lib/format";
import type { Order } from "@/types";
import { clsx } from "clsx";

type TabKey = "orders" | "addresses" | "loyalty" | "settings";

export default function AccountPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [tab, setTab] = useState<TabKey>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const loadOrders = useCallback(async (uid: string) => {
    const supabase = getSupabase();
    if (!supabase) return;
    setLoadingOrders(true);
    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        id, order_reference, user_id, guest_token, full_name, phone, address, state,
        delivery_method, subtotal, delivery_fee, total, payment_method, payment_status,
        status, created_at,
        items:order_items(
          id, order_id, variant_id, product_name, store_name, sku, size, color,
          unit_price, old_price, qty, line_total
        )
      `
      )
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(data as unknown as Order[]);
    } else {
      setOrders([]);
    }
    setLoadingOrders(false);
  }, []);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setCheckingAuth(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user ?? null;
      setUserId(u?.id ?? null);
      setEmail(u?.email ?? null);
      setCheckingAuth(false);
      if (u?.id) loadOrders(u.id);
    });
  }, [loadOrders]);

  const handleSignOut = async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserId(null);
    setEmail(null);
    setOrders([]);
  };

  if (checkingAuth) {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6">
        <div className="h-8 w-40 luxe-shimmer rounded mb-4" />
        <div className="h-64 w-full luxe-shimmer rounded-2xl" />
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="max-w-xl mx-auto px-3 sm:px-4 py-10">
        <EmptyState
          icon={User}
          title="Login to your account"
          description="View your orders, track deliveries, manage addresses and loyalty points."
          action={<Button onClick={() => setAuthOpen(true)}>Login / Sign Up</Button>}
        />
        <AuthModal
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          onSuccess={() => {
            setAuthOpen(false);
            const supabase = getSupabase();
            supabase?.auth.getSession().then(({ data: { session } }) => {
              const u = session?.user ?? null;
              setUserId(u?.id ?? null);
              setEmail(u?.email ?? null);
              if (u?.id) loadOrders(u.id);
            });
          }}
        />
      </div>
    );
  }

  const tabs: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "orders", label: "My Orders", icon: Package },
    { key: "addresses", label: "Addresses", icon: MapPin },
    { key: "loyalty", label: "Loyalty Points", icon: Award },
    { key: "settings", label: "Settings", icon: User },
  ];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 pb-16">
      <div className="flex items-center justify-between gap-2 mb-5">
        <div>
          <h1 className="font-script text-3xl text-luxe-pink">My Account</h1>
          {email ? (
            <p className="text-xs text-luxe-muted mt-0.5">{email}</p>
          ) : null}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSignOut}
          leftIcon={<LogOut className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Sign Out
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-start">
        {/* Sidebar tabs */}
        <aside className="bg-white border border-luxe-border rounded-2xl p-2 space-y-1">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={clsx(
                "w-full flex items-center gap-2 text-xs font-semibold px-3 py-2.5 rounded-xl transition-colors",
                tab === key
                  ? "bg-luxe-pink text-white"
                  : "text-luxe-ink hover:bg-luxe-pink-soft"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </aside>

        {/* Content */}
        <div className="md:col-span-3">
          {tab === "orders" ? (
            <section className="bg-white border border-luxe-border rounded-2xl p-4">
              <h2 className="text-sm font-bold text-luxe-ink mb-3">
                Order History
              </h2>

              {loadingOrders ? (
                <div className="space-y-3">
                  <div className="h-20 luxe-shimmer rounded-xl" />
                  <div className="h-20 luxe-shimmer rounded-xl" />
                </div>
              ) : orders.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No orders yet"
                  description="Your completed orders will appear here."
                  action={
                    <Link href="/category/all">
                      <Button size="sm">Start Shopping</Button>
                    </Link>
                  }
                />
              ) : (
                <ul className="space-y-3">
                  {orders.map((order) => (
                    <li
                      key={order.id}
                      className="border border-luxe-border rounded-xl p-3"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                          <p className="text-xs font-bold text-luxe-ink">
                            {order.order_reference}
                          </p>
                          <p className="text-[11px] text-luxe-muted">
                            {formatDate(order.created_at)}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold px-2 py-1 rounded-full bg-luxe-pink-soft text-luxe-pink-dark">
                          {order.status}
                        </span>
                      </div>

                      {order.items && order.items.length > 0 ? (
                        <ul className="mt-2 space-y-1">
                          {order.items.map((it) => (
                            <li
                              key={it.id}
                              className="flex items-center justify-between text-[11px] text-luxe-ink"
                            >
                              <span className="truncate">
                                {it.product_name} x{it.qty}
                              </span>
                              <span className="font-semibold shrink-0">
                                {formatNaira(it.line_total)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      <div className="flex items-center justify-between border-t border-luxe-border mt-2 pt-2 text-xs">
                        <span className="text-luxe-muted">
                          {order.payment_method}
                        </span>
                        <span className="font-extrabold text-luxe-ink">
                          {formatNaira(order.total)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          {tab === "addresses" ? (
            <section className="bg-white border border-luxe-border rounded-2xl p-4">
              <h2 className="text-sm font-bold text-luxe-ink mb-3">
                Saved Addresses
              </h2>
              <p className="text-xs text-luxe-muted">
                Delivery addresses you enter at checkout will be saved here
                once the backend is connected.
              </p>
            </section>
          ) : null}

          {tab === "loyalty" ? (
            <section className="bg-white border border-luxe-border rounded-2xl p-4">
              <h2 className="text-sm font-bold text-luxe-ink mb-3">
                Loyalty Points
              </h2>
              <p className="text-xs text-luxe-muted">
                Earn points on every completed order. Points balance will load
                live from the loyalty ledger.
              </p>
            </section>
          ) : null}

          {tab === "settings" ? (
            <section className="bg-white border border-luxe-border rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-bold text-luxe-ink">
                Account Settings
              </h2>
              <div className="text-xs text-luxe-muted space-y-1">
                <p>Email: {email}</p>
                <p>
                  Password and security settings will be available here once
                  backend auth is connected.
                </p>
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}