// src/app/api/admin/inventory/restock/route.ts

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

  let variantId = "";
  let addQty = 0;
  try {
    const body = (await request.json()) as { variant_id?: string; add_qty?: number };
    variantId = (body.variant_id ?? "").trim();
    addQty = Number(body.add_qty ?? 0);
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if (!variantId || !Number.isFinite(addQty) || addQty <= 0) {
    return NextResponse.json({ error: "Invalid variant or quantity" }, { status: 400 });
  }

  const { data: row, error: readErr } = await supabaseAdmin
    .from("product_variants")
    .select("stock")
    .eq("id", variantId)
    .maybeSingle();

  if (readErr || !row) {
    return NextResponse.json({ error: "Variant not found" }, { status: 404 });
  }

  const nextStock = (row.stock ?? 0) + addQty;

  const { error: updErr } = await supabaseAdmin
    .from("product_variants")
    .update({ stock: nextStock, updated_at: new Date().toISOString() })
    .eq("id", variantId);

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, stock: nextStock }, { status: 200 });
}