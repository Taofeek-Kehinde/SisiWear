import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * We do not throw at import time if env vars are missing during the frontend phase.
 * Instead, queries return an empty/error state until the backend is connected.
 * No hardcoded demo data is ever returned.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Helper to safely access the configured client.
 * Returns null when env vars are not yet set (backend phase pending).
 */
export function getSupabase(): SupabaseClient | null {
  return supabase;
}