// src/app/api/admin/products/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { slugify } from "@/lib/format";

interface VariantInput {
  sku: string;
  size?: string | null;
  color?: string | null;
  density?: string | null;
  price: number;
  old_price?: number | null;
  stock: number;
  low_stock_alert?: number;
  store_id?: string;
  store_name?: string;
}

interface ProductInput {
  name: string;
  category: string;
  subcategory?: string | null;
  description?: string | null;
  specifications?: Record<string, string> | null;
  images: string[];
  variants: VariantInput[];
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
    return NextResponse.json(
      { error: "Server database is not configured" },
      { status: 500 }
    );
  }

  let body: ProductInput;
  try {
    body = (await request.json()) as ProductInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (
    !body.name ||
    !body.category ||
    !Array.isArray(body.images) ||
    !Array.isArray(body.variants)
  ) {
    return NextResponse.json(
      { error: "Missing required fields: name, category, images, variants" },
      { status: 400 }
    );
  }

  for (const url of body.images) {
    if (
      typeof url !== "string" ||
      !url.startsWith("https://res.cloudinary.com/")
    ) {
      return NextResponse.json(
        { error: "All image URLs must be Cloudinary https URLs" },
        { status: 400 }
      );
    }
  }

  const { data: categoryRow, error: catErr } = await supabaseAdmin
    .from("categories")
    .select("id")
    .eq("slug", body.category.toLowerCase())
    .maybeSingle();

  if (catErr || !categoryRow) {
    return NextResponse.json(
      { error: "Category not found. Create the category first." },
      { status: 400 }
    );
  }

  let subcategoryId: string | null = null;
  if (body.subcategory) {
    const { data: subRow } = await supabaseAdmin
      .from("subcategories")
      .select("id")
      .eq("category_id", categoryRow.id)
      .eq("slug", body.subcategory.toLowerCase())
      .maybeSingle();

    if (subRow) subcategoryId = subRow.id;
  }

  const slugBase = slugify(body.name);
  const slug = `${slugBase}-${Date.now().toString(36)}`;

  const { data: productRow, error: prodErr } = await supabaseAdmin
    .from("products")
    .insert({
      name: body.name.trim(),
      slug,
      category_id: categoryRow.id,
      subcategory_id: subcategoryId,
      description: body.description ?? null,
      specifications: body.specifications ?? null,
      is_active: true,
    })
    .select("id")
    .single();

  if (prodErr || !productRow) {
    return NextResponse.json(
      { error: prodErr?.message ?? "Could not create product" },
      { status: 500 }
    );
  }

  const productId = productRow.id;

  if (body.images.length > 0) {
    const imageRows = body.images.map((url, idx) => ({
      product_id: productId,
      image_url: url,
      sort_order: idx,
      is_primary: idx === 0,
    }));

    const { error: imgErr } = await supabaseAdmin
      .from("product_images")
      .insert(imageRows);

    if (imgErr) {
      return NextResponse.json(
        { error: `Product saved but images failed: ${imgErr.message}` },
        { status: 500 }
      );
    }
  }

  let defaultStoreId: string | null = null;
  const { data: existingStore } = await supabaseAdmin
    .from("stores")
    .select("id")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  if (existingStore) {
    defaultStoreId = existingStore.id;
  }

  for (const v of body.variants) {
    let storeId = v.store_id ?? null;

    if (!storeId && v.store_name) {
      const { data: storeRow } = await supabaseAdmin
        .from("stores")
        .select("id")
        .eq("slug", slugify(v.store_name))
        .maybeSingle();
      if (storeRow) storeId = storeRow.id;
    }

    if (!storeId) storeId = defaultStoreId;

    if (!storeId) {
      return NextResponse.json(
        {
          error:
            "No store found for variant. Create a store first or pass store_id/store_name.",
        },
        { status: 400 }
      );
    }

    const { error: varErr } = await supabaseAdmin
      .from("product_variants")
      .insert({
        product_id: productId,
        store_id: storeId,
        sku: v.sku,
        size: v.size ?? null,
        color: v.color ?? null,
        density: v.density ?? null,
        price: v.price,
        old_price: v.old_price ?? null,
        stock: v.stock,
        low_stock_alert: v.low_stock_alert ?? 5,
        is_active: true,
      });

    if (varErr) {
      return NextResponse.json(
        { error: `Variant insert failed (${v.sku}): ${varErr.message}` },
        { status: 500 }
      );
    }
  }

  return NextResponse.json(
    { ok: true, product_id: productId, slug },
    { status: 201 }
  );
}