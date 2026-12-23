// src/app/[vault]/inventory/page.tsx

"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AlertTriangle, PlusCircle } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { VaultGuard } from "@/components/admin/VaultGuard";

interface InventoryRow {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  stock: number;
  low_stock_alert: number;
  price: number;
  product_name: string;
}

export default function VaultInventoryPage() {
  const [rows, setRows] = useState<InventoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [restockValue, setRestockValue] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("product_variants")
      .select(
        `
        id, sku, size, color, stock, low_stock_alert, price,
        product:products(name)
      `
      )
      .order("stock", { ascending: true })
      .limit(100);

    if (!error && data) {
      const mapped: InventoryRow[] = (
        data as unknown as Array<{
          id: string;
          sku: string;
          size: string | null;
          color: string | null;
          stock: number;
          low_stock_alert: number;
          price: number;
          product: { name: string } | null;
        }>
      ).map((r) => ({
        id: r.id,
        sku: r.sku,
        size: r.size,
        color: r.color,
        stock: r.stock,
        low_stock_alert: r.low_stock_alert,
        price: r.price,
        product_name: r.product?.name ?? "Unnamed product",
      }));
      setRows(mapped);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRestock = async (row: InventoryRow) => {
    const add = Number(restockValue[row.id] ?? "0");
    if (!add || add <= 0 || Number.isNaN(add)) return;

    const supabase = getSupabase();
    if (!supabase) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) return;

    const res = await fetch("/api/admin/inventory/restock", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
        "x-luxe-2fa-verified": "true",
      },
      body: JSON.stringify({ variant_id: row.id, add_qty: add }),
    });

    const body = (await res.json().catch(() => null)) as
      | { ok?: boolean; stock?: number; error?: string }
      | null;

    if (!res.ok || !body?.ok) return;

    const nextStock = body.stock ?? row.stock + add;
    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, stock: nextStock } : r))
    );
    setRestockValue((prev) => ({ ...prev, [row.id]: "" }));
  };

  return (
    <VaultGuard>
      <div>
        <h1 className="font-script text-3xl text-luxe-pink mb-4">Inventory</h1>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-2xl" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={AlertTriangle}
            title="No inventory found"
            description="Stock records will appear here once products are added."
          />
        ) : (
          <div className="space-y-2">
            {rows.map((row) => {
              const isLow = row.stock > 0 && row.stock <= row.low_stock_alert;
              const isOut = row.stock <= 0;
              return (
                <div
                  key={row.id}
                  className="bg-white border border-luxe-border rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-luxe-ink truncate">
                      {row.product_name}
                    </p>
                    <p className="text-[11px] text-luxe-muted">
                      {row.sku} {row.size ? `· ${row.size}` : ""}{" "}
                      {row.color ? `· ${row.color}` : ""}
                    </p>
                    <p
                      className={
                        isOut
                          ? "text-[11px] font-semibold text-luxe-red"
                          : isLow
                          ? "text-[11px] font-semibold text-orange-600"
                          : "text-[11px] font-semibold text-luxe-green"
                      }
                    >
                      {isOut
                        ? "Out of Stock"
                        : isLow
                        ? `Low Stock (${row.stock})`
                        : `In Stock (${row.stock})`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      value={restockValue[row.id] ?? ""}
                      onChange={(e) =>
                        setRestockValue((prev) => ({
                          ...prev,
                          [row.id]: e.target.value,
                        }))
                      }
                      placeholder="Add qty"
                      className="w-20 text-xs rounded-lg border border-luxe-border bg-luxe-cream px-2 py-1.5 outline-none focus:border-luxe-pink text-luxe-ink"
                    />
                    <Button
                      size="sm"
                      onClick={() => handleRestock(row)}
                      leftIcon={<PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />}
                    >
                      Restock
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </VaultGuard>
  );
}