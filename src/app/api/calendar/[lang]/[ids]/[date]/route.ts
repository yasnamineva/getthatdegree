import { hasLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { makeT } from "@/i18n/translate";
import { calendarEntry, findDeadline } from "@/lib/calendar";
import { toIcsEvent } from "@/lib/deadlines";

/** One confirmed deadline as a calendar file with two reminders. Public data only; nothing about the visitor is used. */
export async function GET(_: Request, { params }: { params: Promise<{ lang: string; ids: string; date: string }> }) {
  const { lang, ids: list, date } = await params;
  const ids = [...new Set(decodeURIComponent(list).split(","))];
  const deadline = hasLocale(lang) ? findDeadline(ids, decodeURIComponent(date)) : null;
  if (!hasLocale(lang) || !deadline) return new Response("Not found", { status: 404 });
  const t = makeT(getMessages(lang));
  const uid = `${deadline.programme.id}-${deadline.id}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return new Response(toIcsEvent(calendarEntry(deadline, t, lang, ids), uid, new Date().toISOString().slice(0, 10)), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="${uid}.ics"`,
      "Cache-Control": "public, max-age=0, s-maxage=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
