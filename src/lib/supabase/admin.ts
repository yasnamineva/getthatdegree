import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

/**
 * Secret-key client for trusted server routes only (consent requests and
 * decisions). It bypasses row-level security, so never import it from client code.
 */
export function getAdminSupabase() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !secret) return null;
  return createClient(supabaseUrl, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}
