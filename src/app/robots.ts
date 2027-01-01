import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/account",
        "/cart",
        "/checkout",
        "/wishlist",
        "/x7-k9m2-qz84-vault/",
      ],
    },
    sitemap: "https://sisiwear.com.ng/sitemap.xml",
  };
}
