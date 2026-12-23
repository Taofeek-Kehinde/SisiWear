// src/app/api/admin/products/bulk-csv/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { slugify } from "@/lib/format";

interface CsvRow {
  name: string;
  category: string;
  subcategory?: string;
  description?: string;
  images: string; // pipe-separated Cloudinary URLs: url1|url2
  sku: string;
  size?: string;
  color?: string;
  density?: string;
  price: number;
  old_price?: number;
  stock: number;
  low_stock_alert?: number;
  store_name?: string;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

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

  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "CSV file is required" }, { status: 400 });
  }

  if (!file.name.toLowerCase().endsWith(".csv")) {
    return NextResponse.json({ error: "Only .csv files are allowed" }, { status: 400 });
  }

  const text = await file.text();
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return NextResponse.json({ error: "CSV has no data rows" }, { status: 400 });
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const requiredHeaders = ["name", "category", "images", "sku", "price", "stock"];
  for (const h of requiredHeaders) {
    if (!headers.includes(h)) {
      return NextResponse.json({ error: `Missing CSV column: ${h}` }, { status: 400 });
    }
  }

  const rows: CsvRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? "";
    });

    const images = obj.images
      .split("|")
      .map((u) => u.trim())
      .filter(Boolean);

    for (const url of images) {
      if (!url.startsWith("https://res.cloudinary.com/")) {
        return NextResponse.json(
          { error: `Row ${i + 1}: all images must be Cloudinary URLs` },
          { status: 400 }
        );
      }
    }

    rows.push({
      name: obj.name,
      category: obj.category.toLowerCase(),
      subcategory: obj.subcategory?.toLowerCase(),
      description: obj.description,
      images: obj.images,
      sku: obj.sku,
      size: obj.size || undefined,
      color: obj.color || undefined,
      density: obj.density || undefined,
      price: Number(obj.price),
      old_price: obj.old_price ? Number(obj.old_price) : undefined,
      stock: Number(obj.stock),
      low_stock_alert: obj.low_stock_alert ? Number(obj.low_stock_alert) : 5,
      store_name: obj.store_name || undefined,
    });
  }

  // Resolve categories, subcategories, default store
  const { data: cats } = await supabaseAdmin
    .from("categories")
    .select("id, slug");
  const catMap = new Map<string, string>();
  (cats ?? []).forEach((c: { slug: string; id: string }) => catMap.set(c.slug, c.id));

  const { data: subs } = await supabaseAdmin
    .from("subcategories")
    .select("id, category_id, slug");
  const subMap = new Map<string, string>();
  (subs ?? []).forEach((s: { category_id: string; slug: string; id: string }) =>
    subMap.set(`${s.category_id}:${s.slug}`, s.id)
  );

  const { data: stores } = await supabaseAdmin
    .from("stores")
    .select("id, slug")
    .eq("is_active", true);
  const storeMap = new Map<string, string>();
  (stores ?? []).forEach((s: { slug: string; id: string }) => storeMap.set(s.slug, s.id));
  const defaultStoreId = (stores ?? [])[0]?.id ?? null;

  let inserted = 0;
  const errors: string[] = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const categoryId = catMap.get(r.category);
    if (!categoryId) {
      errors.push(`Row ${i + 2}: category '${r.category}' not found`);
      continue;
    }

    const subId = r.subcategory
      ? subMap.get(`${categoryId}:${r.subcategory}`) ?? null
      : null;

    let storeId: string | null = null;
    if (r.store_name) {
      storeId = storeMap.get(slugify(r.store_name)) ?? null;
    }
    if (!storeId) storeId = defaultStoreId;
    if (!storeId) {
      errors.push(`Row ${i + 2}: no active store available`);
      continue;
    }

    const slug = `${slugify(r.name)}-${Date.now().toString(36)}-${i}`;

    const { data: prod, error: prodErr } = await supabaseAdmin
      .from("products")
      .insert({
        name: r.name,
        slug,
        category_id: categoryId,
        subcategory_id: subId,
        description: r.description || null,
        is_active: true,
      })
      .select("id")
      .single();

    if (prodErr || !prod) {
      errors.push(`Row ${i + 2}: ${prodErr?.message ?? "product insert failed"}`);
      continue;
    }

    const imageUrls = r.images
      .split("|")
      .map((u) => u.trim())
      .filter(Boolean);

    if (imageUrls.length > 0) {
      const imageRows = imageUrls.map((url, idx) => ({
        product_id: prod.id,
        image_url: url,
        sort_order: idx,
        is_primary: idx === 0,
      }));
      await supabaseAdmin.from("product_images").insert(imageRows);
    }

    const { error: varErr } = await supabaseAdmin.from("product_variants").insert({
      product_id: prod.id,
      store_id: storeId,
      sku: r.sku,
      size: r.size ?? null,
      color: r.color ?? null,
      density: r.density ?? null,
      price: r.price,
      old_price: r.old_price ?? null,
      stock: r.stock,
      low_stock_alert: r.low_stock_alert ?? 5,
      is_active: true,
    });

    if (varErr) {
      errors.push(`Row ${i + 2}: variant ${r.sku} failed: ${varErr.message}`);
      continue;
    }

    inserted++;
  }

  return NextResponse.json(
    { inserted, failed: errors.length, errors: errors.slice(0, 20) },
    { status: 200 }
  );
}