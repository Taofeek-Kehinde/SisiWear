// src/app/[vault]/orders/page.tsx

"use client";

import React, { useEffect, useState, useCallback } from "react";
import { getSupabase } from "@/lib/supabase";
import { formatNaira, formatDate } from "@/lib/format";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Package } from "lucide-react";
import type { Order } from "@/types";
import { VaultGuard } from "@/components/admin/VaultGuard";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;

export default function VaultOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        id, order_reference, full_name, phone, address, state, delivery_method,
        subtotal, delivery_fee, total, payment_method, payment_status, status, created_at
      `
      )
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(data as unknown as Order[]);
    } else {
      setOrders([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const updateStatus = async (orderId: string, status: string) => {
    const supabase = getSupabase();
    if (!supabase) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) return;

    const res = await fetch("/api/admin/orders/update-status", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
        "x-luxe-2fa-verified": "true",
      },
      body: JSON.stringify({ order_id: orderId, status }),
    });

    if (!res.ok) return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: status as Order["status"] } : o
      )
    );
  };

  return (
    <VaultGuard>
      <div>
        <h1 className="font-script text-3xl text-luxe-pink mb-4">Orders</h1>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders yet"
            description="Customer orders will appear here as they are placed."
          />
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-luxe-border rounded-2xl p-4"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <p className="text-xs font-bold text-luxe-ink">
                      {order.order_reference}
                    </p>
                    <p className="text-[11px] text-luxe-muted">
                      {order.full_name} · {order.phone} · {order.state}
                    </p>
                  </div>
                  <p className="text-sm font-extrabold text-luxe-ink">
                    {formatNaira(order.total)}
                  </p>
                </div>

                <p className="text-[11px] text-luxe-muted mt-1">
                  {order.address} · {order.delivery_method} ·{" "}
                  {order.payment_method} ({order.payment_status})
                </p>

                <div className="flex items-center justify-between mt-3 gap-2">
                  <span className="text-[11px] text-luxe-muted">
                    {formatDate(order.created_at)}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="text-xs rounded-lg border border-luxe-border bg-luxe-cream px-2 py-1.5 outline-none focus:border-luxe-pink text-luxe-ink"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </VaultGuard>
  );
}