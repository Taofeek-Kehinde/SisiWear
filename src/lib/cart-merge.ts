// src/lib/cart-merge.ts

import { getSupabase } from "./supabase";
import { GUEST_COOKIE_NAME } from "./constants";
import type { CartItem } from "@/types";

/**
 * Read the guest cookie value in the browser.
 * The HttpOnly cookie itself is set by middleware; this reads the non-sensitive ID
 * exposed via document.cookie or falls back to localStorage if needed.
 */
export function getGuestTokenFromCookie(): string | null {
  if (typeof document === "undefined") return null;

  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${GUEST_COOKIE_NAME}=`));

  if (!match) return null;
  return decodeURIComponent(match.split("=")[1] ?? "") || null;
}

/**
 * Merge the browser cart into the logged-in user's database cart.
 *
 * Rules:
 * - Runs only after a successful login/signup (valid Supabase session).
 * - Sends each cart item by variant_id + qty.
 * - Server-side RPC `merge_guest_cart` is idempotent:
 *   - If the variant is already in the user's cart, quantities are summed,
 *     capped by live stock.
 *   - If the variant is out of stock, it is kept in the response with a flag
 *     so the UI can show "Out of Stock" instead of silently dropping it.
 * - If the RPC fails (slow network), the local cart is NOT cleared, so
 *   nothing is lost; the user can retry.
 */
export async function mergeGuestCartToAccount(
  items: CartItem[],
  guestToken: string | null
): Promise<{ merged: boolean; error: string | null }> {
  if (items.length === 0) {
    return { merged: true, error: null };
  }

  const supabase = getSupabase();
  if (!supabase) {
    // Backend not connected yet during frontend phase.
    // Keep the local cart intact; do not clear it.
    return { merged: false, error: "Database not configured" };
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user) {
    return { merged: false, error: "Not authenticated" };
  }

  const payload = items.map((item) => ({
    variant_id: item.variant_id,
    qty: item.qty,
  }));

  const { error } = await supabase.rpc("merge_guest_cart", {
    p_user_id: session.user.id,
    p_guest_token: guestToken,
    p_items: payload,
  });

  if (error) {
    // Do not clear the browser cart on failure; user keeps their items.
    return { merged: false, error: error.message };
  }

  return { merged: true, error: null };
}