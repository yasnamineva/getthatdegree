// Daily deadline reminders. Scheduled by vercel.json at 06:00 UTC. Vercel Cron
// sends `Authorization: Bearer $CRON_SECRET`. `?dry=1` checks every due
// reminder but sends and changes nothing.

import { getRecord } from "@/lib/records";
import { ApiError, errorStatus } from "@/lib/server/errors";
import { reminderEmail, resendSender } from "@/lib/server/reminder-email";
import { runReminders } from "@/lib/server/reminder-job";
import { dbReminderStore } from "@/lib/server/reminder-store";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const maxDuration = 300;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const admin = getAdminSupabase();
  if (!admin) return Response.json({ error: "not_configured" }, { status: 503 });

  const dry = new URL(request.url).searchParams.get("dry") === "1";
  const key = process.env.RESEND_API_KEY;
  const from = process.env.DIGEST_FROM;
  if (!dry && !(key && from)) return Response.json({ error: "email_not_configured" }, { status: 503 });
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;

  try {
    const { preview, ...counts } = await runReminders({
      store: dbReminderStore(admin),
      record: getRecord,
      render: reminderEmail(site),
      send: resendSender(key ?? "", from ?? ""),
      now: () => new Date(),
      dry,
    });
    if (dry) return Response.json({ ...counts, preview });
    await Promise.all([
      admin.from("audit_events").insert({ action: "reminders.run", entity_type: "job", entity_id: "reminders", metadata_redacted: counts }),
      admin.rpc("purge_operational_data"),
    ]);
    return Response.json(counts);
  } catch (error) {
    const code = error instanceof ApiError ? error.code : "internal";
    return Response.json({ error: code }, { status: errorStatus[code] });
  }
}
