// Weekly parent digest. Scheduled by vercel.json (Mondays 06:00 UTC = 08:00/09:00
// in Sofia). Vercel Cron sends `Authorization: Bearer $CRON_SECRET`.
// `?dry=1` builds everything but sends nothing, for testing.

import { buildDigest, digestHtml } from "@/lib/digest";
import type { StudentState } from "@/lib/student-store";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getMessages } from "@/i18n/messages";
import { makeT } from "@/i18n/translate";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const admin = getAdminSupabase();
  if (!admin) return Response.json({ error: "not_configured" }, { status: 503 });

  const dry = new URL(request.url).searchParams.get("dry") === "1";
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.DIGEST_FROM ?? "GetThatDegree <updates@getthatdegree.com>";
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  if (!dry && !resendKey) return Response.json({ error: "email_not_configured" }, { status: 503 });

  const { data: links, error } = await admin.from("parent_links").select("parent_id, student_id");
  if (error) return Response.json({ error: "query_failed" }, { status: 500 });

  const parentIds = [...new Set((links ?? []).map((l) => l.parent_id as string))];
  const studentIds = [...new Set((links ?? []).map((l) => l.student_id as string))];
  const [{ data: parents }, { data: states }] = await Promise.all([
    admin.from("profiles").select("id, locale, digest_opt_in").in("id", parentIds.length ? parentIds : ["00000000-0000-0000-0000-000000000000"]),
    admin.from("student_state").select("user_id, state").in("user_id", studentIds.length ? studentIds : ["00000000-0000-0000-0000-000000000000"]),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const results = { sent: 0, skipped: 0, failed: 0, preview: null as string | null };

  for (const parent of parents ?? []) {
    if (!parent.digest_opt_in) {
      results.skipped++;
      continue;
    }
    const locale = parent.locale === "en" ? "en" : "bg";
    const t = makeT(getMessages(locale));
    const { data: user } = await admin.auth.admin.getUserById(parent.id);
    const email = user?.user?.email;
    if (!email) {
      results.skipped++;
      continue;
    }
    const children = (links ?? []).filter((l) => l.parent_id === parent.id).map((l) => l.student_id);
    for (const childId of children) {
      const state = (states ?? []).find((s) => s.user_id === childId)?.state as Partial<StudentState> | undefined;
      const digest = buildDigest(state ?? {}, today, t, locale);
      if (digest.quiet) {
        results.skipped++;
        continue;
      }
      const html = digestHtml(digest, t, site, locale);
      if (dry) {
        results.preview ??= html;
        results.sent++;
        continue;
      }
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: email,
          subject: t("{name}'s week on GetThatDegree", { name: digest.name || t("Your child") }),
          html,
        }),
      });
      if (response.ok) results.sent++;
      else results.failed++;
    }
  }

  return Response.json(dry ? results : { ...results, preview: undefined });
}
