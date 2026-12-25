"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseConfigured, supabasePublishableKey, supabaseUrl } from "./env";

/** Browser client (a singleton inside @supabase/ssr), or null when Supabase isn't configured. */
export function getSupabase() {
  return supabaseConfigured ? createBrowserClient(supabaseUrl, supabasePublishableKey) : null;
}
