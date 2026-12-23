// src/app/api/2fa/verify/route.ts

import { NextRequest, NextResponse } from "next/server";
import { verify } from "otplib"; // v13 named export
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;
const twoFaSecret = process.env.ADMIN_2FA_SECRET;

export async function POST(request: NextRequest) {
  if (!twoFaSecret) {
    return NextResponse.json(
      { error: "Two-factor service is not configured" },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser(token);

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = (user.app_metadata as { role?: string } | undefined)?.role;
  if (role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let otp = "";
  try {
    const body = (await request.json()) as { code?: string };
    otp = (body.code ?? "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!/^\d{6}$/.test(otp)) {
    return NextResponse.json(
      { error: "Enter a valid 6-digit code" },
      { status: 400 }
    );
  }

  // v13: verify returns a result object, not a boolean
  // epochTolerance is in SECONDS (not steps like v12 window)
  const result = await verify({
    secret: twoFaSecret,
    token: otp,
    epochTolerance: 30, // allow ±30 seconds clock drift
  });

  if (!result.valid) {
    return NextResponse.json(
      { error: "Invalid verification code" },
      { status: 401 }
    );
  }

  return NextResponse.json({ verified: true }, { status: 200 });
}