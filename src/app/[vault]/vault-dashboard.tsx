// src/app/[vault]/vault-dashboard.tsx

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Package,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { formatNaira } from "@/lib/format";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

const RAW_SECRET_PATH =
  process.env.NEXT_PUBLIC_VAULT_ROUTE || "x7-k9m2-qz84-vault";

interface Stats {
  products: number;
  orders: number;
  revenueToday: number;
  lowStockCount: number;
}

export default function VaultDashboardPage() {
  const params = useParams<{ vault: string }>();
  const vaultSegment = params?.vault ?? "";

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [needs2FA, setNeeds2FA] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  // 1. Auth + 2FA state check
  useEffect(() => {
    let mounted = true;

    async function check() {
      const supabase = getSupabase();
      if (!supabase) {
        setCheckingAuth(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!mounted) return;

      if (!session?.user) {
        setIsAdmin(false);
        setCheckingAuth(false);
        return;
      }

      const role = (session.user.app_metadata as { role?: string } | undefined)
        ?.role;
      if (role !== "admin") {
        setIsAdmin(false);
        setCheckingAuth(false);
        return;
      }

      setIsAdmin(true);
      const verified =
        typeof window !== "undefined" &&
        window.sessionStorage.getItem("luxe_admin_2fa") === "verified";
      setNeeds2FA(!verified);
      setCheckingAuth(false);
    }

    check();
    return () => {
      mounted = false;
    };
  }, []);

  // 2. Load stats only after admin + 2FA
  useEffect(() => {
    if (!isAdmin || needs2FA) return;
    let mounted = true;

    async function load() {
      const supabase = getSupabase();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const [prodRes, orderRes, revenueRes, lowStockRes] = await Promise.all([
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase
          .from("orders")
          .select("total")
          .eq("payment_status", "paid")
          .gte("created_at", startOfDay.toISOString()),
        supabase
          .from("product_variants")
          .select("id, stock, low_stock_alert")
          .lte("stock", 5)
          .gt("stock", 0),
      ]);

      if (!mounted) return;

      const revenueToday = (revenueRes.data ?? []).reduce(
        (sum, row: { total: number }) => sum + (row.total ?? 0),
        0
      );

      setStats({
        products: prodRes.count ?? 0,
        orders: orderRes.count ?? 0,
        revenueToday,
        lowStockCount: (lowStockRes.data ?? []).length,
      });
      setLoading(false);
    }

    load();
    return () => {
      mounted = false;
    };
  }, [isAdmin, needs2FA]);

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);

    const code = otp.trim();
    if (!/^\d{6}$/.test(code)) {
      setOtpError("Enter the 6-digit code from your authenticator.");
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setOtpError("Two-factor service unavailable.");
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setOtpError("Please sign in again.");
      return;
    }

    setVerifying(true);

    try {
      const res = await fetch("/api/2fa/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ code }),
      });

      const body = (await res.json().catch(() => null)) as
        | { verified?: boolean; error?: string }
        | null;

      if (!res.ok || !body?.verified) {
        setOtpError(body?.error ?? "Invalid verification code.");
        return;
      }

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("luxe_admin_2fa", "verified");
      }
      setNeeds2FA(false);
      setOtp("");
    } catch {
      setOtpError("Verification failed. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  // Secret path check
  if (vaultSegment !== RAW_SECRET_PATH) {
    return (
      <div className="max-w-md mx-auto px-3 py-20 text-center">
        <h1 className="font-script text-3xl text-luxe-pink">Page Not Found</h1>
        <p className="text-xs text-luxe-muted mt-2">
          The page you are looking for does not exist.
        </p>
      </div>
    );
  }

  if (checkingAuth) {
    return (
      <div className="max-w-3xl mx-auto px-3 py-10">
        <div className="h-8 w-48 luxe-shimmer rounded mb-4" />
        <div className="h-40 w-full luxe-shimmer rounded-2xl" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-3 py-16 text-center">
        <Lock className="h-10 w-10 text-luxe-pink mx-auto" aria-hidden="true" />
        <h1 className="font-script text-3xl text-luxe-pink mt-3">
          Restricted Area
        </h1>
        <p className="text-xs text-luxe-muted mt-2">
          You do not have permission to view this page.
        </p>
      </div>
    );
  }

  if (needs2FA) {
    return (
      <div className="max-w-sm mx-auto px-3 py-16">
        <div className="bg-white border border-luxe-border rounded-2xl p-5 text-center">
          <ShieldCheck
            className="h-10 w-10 text-luxe-pink mx-auto"
            aria-hidden="true"
          />
          <h1 className="font-script text-2xl text-luxe-pink mt-2">
            Security Verification
          </h1>
          <p className="text-xs text-luxe-muted mt-1">
            Enter the 6-digit code from your authenticator app.
          </p>

          <form onSubmit={handleVerify2FA} className="mt-4 space-y-3">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full text-center text-lg tracking-[0.5em] font-bold rounded-xl border border-luxe-border bg-luxe-cream px-3 py-2.5 outline-none focus:border-luxe-pink text-luxe-ink"
              placeholder="000000"
            />
            {otpError ? (
              <p className="text-[11px] text-luxe-red">{otpError}</p>
            ) : null}
            <Button type="submit" fullWidth loading={verifying}>
              Verify Code
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-6">
      <h1 className="font-script text-3xl text-luxe-pink mb-4">
        Store Overview
      </h1>

      {loading || !stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<Package className="h-5 w-5 text-luxe-pink" aria-hidden="true" />}
            label="Active Products"
            value={stats.products.toLocaleString()}
          />
          <StatCard
            icon={<ShoppingBag className="h-5 w-5 text-luxe-gold" aria-hidden="true" />}
            label="Total Orders"
            value={stats.orders.toLocaleString()}
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5 text-luxe-green" aria-hidden="true" />}
            label="Revenue Today"
            value={formatNaira(stats.revenueToday)}
          />
          <StatCard
            icon={<AlertTriangle className="h-5 w-5 text-luxe-red" aria-hidden="true" />}
            label="Low Stock Items"
            value={stats.lowStockCount.toLocaleString()}
          />
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href={`/${RAW_SECRET_PATH}/products`}
          className="bg-white border border-luxe-border rounded-2xl p-4 hover:border-luxe-pink transition-colors"
        >
          <h2 className="text-sm font-bold text-luxe-ink">Manage Products</h2>
          <p className="text-xs text-luxe-muted mt-1">
            Upload new products with Cloudinary image links and store variants.
          </p>
        </Link>

        <Link
          href={`/${RAW_SECRET_PATH}/orders`}
          className="bg-white border border-luxe-border rounded-2xl p-4 hover:border-luxe-pink transition-colors"
        >
          <h2 className="text-sm font-bold text-luxe-ink">Manage Orders</h2>
          <p className="text-xs text-luxe-muted mt-1">
            View, confirm, ship and track customer orders.
          </p>
        </Link>

        <Link
          href={`/${RAW_SECRET_PATH}/inventory`}
          className="bg-white border border-luxe-border rounded-2xl p-4 hover:border-luxe-pink transition-colors"
        >
          <h2 className="text-sm font-bold text-luxe-ink">Inventory</h2>
          <p className="text-xs text-luxe-muted mt-1">
            Monitor stock levels and low-stock alerts.
          </p>
        </Link>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-white border border-luxe-border rounded-2xl p-4">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-xs font-semibold text-luxe-muted">{label}</span>
      </div>
      <p className="text-2xl font-extrabold text-luxe-ink mt-2">{value}</p>
    </div>
  );
}