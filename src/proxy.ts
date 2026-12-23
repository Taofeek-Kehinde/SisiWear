// src/proxy.ts

import { NextRequest, NextResponse } from "next/server";
import { GUEST_COOKIE_NAME } from "@/lib/constants";

const ADMIN_SECRET_PATH =
  process.env.ADMIN_SECRET_PATH || "/x7-k9m2-qz84-vault";

const KNOWN_TOP_SEGMENTS = new Set([
  "",
  "api",
  "category",
  "product",
  "cart",
  "checkout",
  "wishlist",
  "account",
  "help",
  "sell",
  "privacy",
  "cookies",
  "about",
  "terms",
  "payment-info",
  "stores",
  "flash-sales",
  "manifest.json",
  "banner.png",
  "banner.webp",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

function generateGuestId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `guest_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  // 1. Hard block non-API paths containing "admin" (case-insensitive).
  //    Allow /api/admin/* to pass through so API routes can check Bearer token + 2FA.
  if (!pathname.startsWith("/api/") && /admin/i.test(pathname)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  // 2. Resolve top-level segment
  const topSegment = pathname.split("/")[1] ?? "";
  const isSecretVault =
    pathname === ADMIN_SECRET_PATH ||
    pathname.startsWith(`${ADMIN_SECRET_PATH}/`);

  // 3. Allow known routes, API routes, and the secret vault.
  const isKnown = KNOWN_TOP_SEGMENTS.has(topSegment) || isSecretVault;

  if (!isKnown) {
    return new NextResponse("Not Found", { status: 404 });
  }

  // 4. Guest cookie: create if missing
  const existingGuestId = request.cookies.get(GUEST_COOKIE_NAME)?.value;
  const guestId = existingGuestId || generateGuestId();

  // 5. Security headers
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );

  // 6. Set guest cookie if missing
  if (!existingGuestId) {
    response.cookies.set({
      name: GUEST_COOKIE_NAME,
      value: guestId,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|banner.png|banner.webp|icons).*)",
  ],
};