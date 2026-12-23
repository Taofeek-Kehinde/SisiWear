// src/app/api/payments/paystack/webhook/route.ts

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";

const paystackSecret = process.env.PAYSTACK_SECRET_KEY;

export async function POST(request: NextRequest) {
  if (!paystackSecret) {
    return NextResponse.json(
      { error: "Payment service is not configured" },
      { status: 500 }
    );
  }

  // 1. Read raw body for signature verification
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 401 });
  }

  const expected = crypto
    .createHmac("sha512", paystackSecret)
    .update(rawBody)
    .digest("hex");

  if (signature !== expected) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  if (!supabaseAdmin) {
    return NextResponse.json(
      { error: "Server database is not configured" },
      { status: 500 }
    );
  }

  let event: {
    event?: string;
    data?: {
      reference?: string;
      status?: string;
      amount?: number;
      id?: number;
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // 2. Only process successful charge events
  if (event.event !== "charge.success") {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  const reference = event.data?.reference;
  const status = event.data?.status;

  if (!reference || status !== "success") {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  // 3. Confirm payment atomically via RPC
  const { data, error } = await supabaseAdmin.rpc("confirm_order_payment", {
    p_order_reference: reference,
    p_provider_reference: String(event.data?.id ?? reference),
    p_raw_webhook: event,
  });

  if (error) {
    // Return 200 so Paystack does not keep retrying if order expired/cancelled;
    // but log server-side for admin review.
    console.error("confirm_order_payment error:", error.message);
    return NextResponse.json({ received: true, note: error.message }, { status: 200 });
  }

  return NextResponse.json({ received: true, data }, { status: 200 });
}