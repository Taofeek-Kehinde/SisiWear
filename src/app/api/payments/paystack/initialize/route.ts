// src/app/api/payments/paystack/initialize/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;
const paystackSecret = process.env.PAYSTACK_SECRET_KEY;

export async function POST(request: NextRequest) {
  if (!paystackSecret) {
    return NextResponse.json(
      { error: "Payment service is not configured" },
      { status: 500 }
    );
  }

  // 1. Authenticated user check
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

  // 2. Read order reference + email
  let orderReference = "";
  let email = user.email ?? "";
  try {
    const body = (await request.json()) as {
      order_reference?: string;
      email?: string;
    };
    orderReference = (body.order_reference ?? "").trim();
    if (body.email) email = body.email.trim();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!orderReference) {
    return NextResponse.json(
      { error: "order_reference is required" },
      { status: 400 }
    );
  }

  // 3. Verify order belongs to this user and is pending
  const { data: orderRow, error: orderErr } = await supabase
    .from("orders")
    .select("id, order_reference, user_id, total, payment_status, status")
    .eq("order_reference", orderReference)
    .eq("user_id", user.id)
    .maybeSingle();

  if (orderErr || !orderRow) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (orderRow.payment_status === "paid") {
    return NextResponse.json(
      { error: "Order is already paid" },
      { status: 400 }
    );
  }

  if (orderRow.status === "cancelled") {
    return NextResponse.json(
      { error: "Order has expired or been cancelled" },
      { status: 400 }
    );
  }

  // 4. Initialize Paystack transaction (amount in kobo)
  const callbackUrl = `${request.nextUrl.origin}/checkout?reference=${encodeURIComponent(
    orderReference
  )}`;

  const paystackRes = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${paystackSecret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: Math.round(Number(orderRow.total) * 100),
        reference: orderReference,
        callback_url: callbackUrl,
        metadata: {
          order_id: orderRow.id,
          order_reference: orderRow.order_reference,
        },
      }),
    }
  );

  const paystackJson = (await paystackRes.json()) as {
    status?: boolean;
    message?: string;
    data?: { authorization_url?: string; access_code?: string; reference?: string };
  };

  if (!paystackRes.ok || !paystackJson.status || !paystackJson.data?.authorization_url) {
    return NextResponse.json(
      { error: paystackJson.message ?? "Could not initialize payment" },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      authorization_url: paystackJson.data.authorization_url,
      access_code: paystackJson.data.access_code,
      reference: paystackJson.data.reference ?? orderReference,
    },
    { status: 200 }
  );
}