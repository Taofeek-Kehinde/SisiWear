import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getSupabase } from "@/lib/supabase";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");

  const baseUrl = "https://sisiwear.com.ng";
  const entries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/category/all`,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const supabase = getSupabase();
  if (!supabase) return entries;

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase
      .from("categories")
      .select("slug")
      .eq("is_active", true),
    supabase
      .from("products")
      .select("slug, created_at")
      .eq("is_active", true),
  ]);

  for (const category of categories ?? []) {
    if (!category.slug) continue;
    entries.push({
      url: `${baseUrl}/category/${encodeURIComponent(category.slug)}`,
      changeFrequency: "daily",
      priority: 0.8,
    });
  }

  for (const product of products ?? []) {
    if (!product.slug) continue;
    entries.push({
      url: `${baseUrl}/product/${encodeURIComponent(product.slug)}`,
      lastModified: product.created_at ? new Date(product.created_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  return entries;
}
