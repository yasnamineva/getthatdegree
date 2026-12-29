import { isTooYoung } from "@/lib/account-age";
import { tooMany } from "@/lib/server/shared-limiter";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getServerSupabase } from "@/lib/supabase/server";

/**
 * A student invites a parent to see their plan, by choice. The parent gets a Supabase
 * invite email (or signs in with their existing account) and decides on /parent.
 */
export async function POST(request: Request) {
  const supabase = await getServerSupabase();
  const admin = getAdminSupabase();
  if (!supabase || !admin) return Response.json({ error: "not_configured" }, { status: 503 });

  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims.sub;
  const studentEmail = String(claims?.claims.email ?? "").toLowerCase();
  if (!uid) return Response.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { parentEmail?: unknown; locale?: unknown };
  const parentEmail = typeof body.parentEmail === "string" ? body.parentEmail.trim().toLowerCase() : "";
  const locale = body.locale === "en" ? "en" : "bg";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail) || parentEmail === studentEmail) {
    return Response.json({ error: "invalid_email" }, { status: 400 });
  }

  const { data: profile } = await supabase.from("profiles").select("birth_date").eq("id", uid).maybeSingle();
  if (!profile?.birth_date || isTooYoung(profile.birth_date)) return Response.json({ error: "no_account_yet" }, { status: 403 });

  // Each request emails an address the student typed, so nobody can use it to flood a mailbox.
  const day = 86_400;
  const limited = await tooMany(request, [
    { name: "consent.request.student", max: 3, windowSeconds: day, who: uid },
    { name: "consent.request.parent", max: 3, windowSeconds: day, who: parentEmail },
    { name: "consent.request.address", max: 30, windowSeconds: day },
  ]);
  if (limited) return limited;

  // One open request at a time: replace any earlier pending one.
  await admin.from("parental_consents").delete().eq("student_id", uid).eq("status", "pending");
  const { error } = await admin.from("parental_consents").insert({ student_id: uid, parent_email: parentEmail });
  if (error) return Response.json({ error: "failed" }, { status: 500 });

  const origin = new URL(request.url).origin;
  const { error: inviteError } = await admin.auth.admin.inviteUserByEmail(parentEmail, {
    data: { role: "parent", locale },
    redirectTo: `${origin}/api/auth/callback?next=/${locale}/parent`,
  });
  // An existing account can't be invited again; that parent just signs in.
  return Response.json({ ok: true, invited: !inviteError });
}
