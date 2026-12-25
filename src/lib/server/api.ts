// The gateway wired to this app. Server only: never import it from client code.

import { getAdminSupabase } from "@/lib/supabase/admin";
import { getServerSupabase } from "@/lib/supabase/server";
import { fromDb } from "./errors";
import { createGateway, type Role, type Session } from "./gateway";
import { createLimiter, dbIdempotency } from "./limits";

/** The signed-in user with the role stored in their profile, never the one in their token's metadata. */
export async function getSession(): Promise<Session | null> {
  const db = await getServerSupabase();
  if (!db) return null;
  const { data } = await db.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return { user: null, db };
  const { data: profile, error } = await db.from("profiles").select("role").eq("id", claims.sub).maybeSingle();
  if (error) throw fromDb(error);
  return { user: { id: claims.sub, aal: String(claims.aal ?? "aal1"), role: (profile?.role as Role | undefined) ?? null }, db };
}

export const route = createGateway({
  session: getSession,
  service: getAdminSupabase,
  limiter: createLimiter(getAdminSupabase),
  idempotency: dbIdempotency,
  log: (entry) => console.info(JSON.stringify({ type: "api", ...entry })),
  now: () => new Date(),
});
