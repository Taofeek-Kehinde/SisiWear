// src/app/api/admin/orders/update-status/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { verifyAdminRequest } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const auth = await verifyAdminRequest(request);
  if (auth.error || !auth.userId) {
    return NextResponse.json(
      { error: auth.error ?? "Unauthorized" },
      { status: auth.error === "Forbidden" ? 403 : 401 }
    );
  }

  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Server DB not configured" }, { status: 500 });
  }

  let orderId = "";
  let status = "";
  try {
    const body = (await request.json()) as { order_id?: string; status?: string };
    orderId = (body.order_id ?? "").trim();
    status = (body.status ?? "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const allowed = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
  if (!orderId || !allowed.includes(status)) {
    return NextResponse.json({ error: "Invalid order_id or status" }, { status: 400 });
  }

  const { error } = await supabaseAdmin
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", orderId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}