// src/lib/admin-auth.ts

import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;

export async function verifyAdminRequest(
  request: NextRequest
): Promise<{ userId: string | null; error: string | null }> {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return { userId: null, error: "Unauthorized" };
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    return { userId: null, error: "Unauthorized" };
  }

  const role = (user.app_metadata as { role?: string } | undefined)?.role;
  if (role !== "admin") {
    return { userId: null, error: "Forbidden" };
  }

  const twoFactor = request.headers.get("x-luxe-2fa-verified");
  if (twoFactor !== "true") {
    return { userId: null, error: "Two-factor verification required" };
  }

  return { userId: user.id, error: null };
}