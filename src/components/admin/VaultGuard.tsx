// src/components/admin/VaultGuard.tsx

"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Lock } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";

export function VaultGuard({ children }: { children: React.ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [needs2FA, setNeeds2FA] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function check() {
      const supabase = getSupabase();
      if (!supabase) {
        setChecking(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!mounted) return;

      if (!session?.user) {
        setIsAdmin(false);
        setChecking(false);
        return;
      }

      const role = (session.user.app_metadata as { role?: string } | undefined)
        ?.role;
      if (role !== "admin") {
        setIsAdmin(false);
        setChecking(false);
        return;
      }

      setIsAdmin(true);
      const verified =
        typeof window !== "undefined" &&
        window.sessionStorage.getItem("luxe_admin_2fa") === "verified";
      setNeeds2FA(!verified);
      setChecking(false);
    }

    check();
    return () => {
      mounted = false;
    };
  }, []);

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const code = otp.trim();
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code.");
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setError("Two-factor service unavailable.");
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) {
      setError("Please sign in again.");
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
        setError(body?.error ?? "Invalid verification code.");
        return;
      }
      window.sessionStorage.setItem("luxe_admin_2fa", "verified");
      setNeeds2FA(false);
    } catch {
      setError("Verification failed.");
    } finally {
      setVerifying(false);
    }
  };

  if (checking) {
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
          <ShieldCheck className="h-10 w-10 text-luxe-pink mx-auto" aria-hidden="true" />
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
            {error ? <p className="text-[11px] text-luxe-red">{error}</p> : null}
            <Button type="submit" fullWidth loading={verifying}>
              Verify Code
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}