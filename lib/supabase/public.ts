import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/env";

/** Read-only, cookie-less client for published content. */
let cache: SupabaseClient | null = null;

export function createSupabasePublicClient(): SupabaseClient | null {
  if (!supabaseEnv.url || !supabaseEnv.anonKey) return null;

  cache ??= createClient(supabaseEnv.url, supabaseEnv.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cache;
}
