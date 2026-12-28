import { tooMany } from "@/lib/server/shared-limiter";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getServerSupabase } from "@/lib/supabase/server";

/** A parent grants or declines a consent request addressed to their email. */
export async function POST(request: Request) {
  const supabase = await getServerSupabase();
  const admin = getAdminSupabase();
  if (!supabase || !admin) return Response.json({ error: "not_configured" }, { status: 503 });

  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims.sub;
  if (!uid) return Response.json({ error: "unauthorized" }, { status: 401 });

  const limited = await tooMany(request, [{ name: "consent.decide", max: 30, windowSeconds: 3600, who: uid }]);
  if (limited) return limited;

  const body = (await request.json().catch(() => ({}))) as { id?: unknown; decision?: unknown };
  if (typeof body.id !== "string" || (body.decision !== "granted" && body.decision !== "revoked")) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  const { data: consent } = await supabase.from("parental_consents").select("id, student_id, parent_email").eq("id", body.id).maybeSingle();
  // The student sees the request too, so check who it was sent to.
  const email = String(claims.claims.email ?? "").toLowerCase();
  if (!consent || consent.student_id === uid || consent.parent_email.toLowerCase() !== email) return Response.json({ error: "not_found" }, { status: 404 });

  const { error } = await admin
    .from("parental_consents")
    .update({ status: body.decision, parent_id: uid, decided_at: new Date().toISOString() })
    .eq("id", consent.id);
  if (error) return Response.json({ error: "failed" }, { status: 500 });

  if (body.decision === "granted") {
    await admin.from("parent_links").upsert({ parent_id: uid, student_id: consent.student_id });
  } else {
    await admin.from("parent_links").delete().eq("parent_id", uid).eq("student_id", consent.student_id);
  }
  return Response.json({ ok: true });
}
