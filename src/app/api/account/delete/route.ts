import { tooMany } from "@/lib/server/shared-limiter";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getServerSupabase } from "@/lib/supabase/server";

/** Deletes the signed-in person's own account. Every table that names them goes with it (on delete cascade). */
export async function POST(request: Request) {
  const supabase = await getServerSupabase();
  const admin = getAdminSupabase();
  if (!supabase || !admin) return Response.json({ error: "not_configured" }, { status: 503 });

  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims.sub;
  if (!uid) return Response.json({ error: "unauthorized" }, { status: 401 });

  // A page on another site must not be able to delete the account of whoever visits it.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "forbidden" }, { status: 403 });

  const limited = await tooMany(request, [{ name: "account.delete", max: 5, windowSeconds: 3600, who: uid }]);
  if (limited) return limited;

  const { error } = await admin.auth.admin.deleteUser(uid);
  return error ? Response.json({ error: "failed" }, { status: 500 }) : Response.json({ ok: true });
}
