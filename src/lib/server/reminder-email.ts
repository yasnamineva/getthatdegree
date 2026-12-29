// The reminder email and its delivery through Resend.

import { uniName } from "@/lib/university-name";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { daysBetween, formatDate } from "@/lib/format";
import { getMessages } from "@/i18n/messages";
import { makeT } from "@/i18n/translate";
import type { JobDeps, ReminderEmail, SendResult } from "./reminder-job";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function reminderEmail(site: string): JobDeps["render"] {
  return ({ record, date, source, locale, today }) => {
    const t = makeT(getMessages(locale));
    const programme = getProgramme(record.programmeId);
    const university = programme ? uniName(getUniversity(programme.universityId).name, t) : "";
    const when = formatDate(date.date, locale);
    const days = daysBetween(today, date.date);
    const label = t(date.label);
    const row = (k: string, v: string) =>
      `<tr><td style="padding:10px 12px 10px 0;border-bottom:1px solid #e6e4df;font-size:14px;color:#5f6368;vertical-align:top">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid #e6e4df;font-size:15px;color:#171717">${v}</td></tr>`;
    const time = [date.time, date.timezone].filter(Boolean).join(" ") || t("The page doesn't say what time or time zone. Don't leave it to the last day.");
    const body = [
      `<p style="margin:0;font-size:16px;color:#171717">${esc(days === 0 ? t("This date is today.") : days === 1 ? t("One day left.") : t("{n} days left.", { n: days }))}</p>`,
      `<h1 style="margin:12px 0 4px;font-family:Georgia,serif;font-size:24px;color:#12305a">${esc(when)}</h1>`,
      `<p style="margin:0 0 16px;font-size:16px;color:#171717">${esc(label)}</p>`,
      `<table width="100%" cellpadding="0" cellspacing="0">`,
      row(t("Programme"), `<strong>${esc(programme?.name ?? record.officialTitle)}</strong><br/>${esc(university)}`),
      row(t("Intake"), `${esc(date.intake)}, ${esc(date.academicYear)}`),
      row(t("Who it applies to"), esc(date.applicantCategory)),
      row(t("Time"), esc(time)),
      row(t("Source"), `<a href="${esc(source.url)}" style="color:#1d4e89">${esc(source.title)}</a><br/>${esc(t("Checked on {date}", { date: formatDate(source.checkedAt, locale) }))}`),
      `</table>`,
      `<p style="margin:20px 0 0;padding:12px 16px;border-radius:10px;background:#f1efea;font-size:14px;color:#171717">${esc(
        t("Universities can change dates. Open the official page before you rely on this one."),
      )}</p>`,
      `<p style="margin:24px 0 0"><a href="${esc(source.url)}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#1d4e89;color:#ffffff;font-weight:600;text-decoration:none">${esc(t("Open the official page"))}</a></p>`,
    ].join("");
    const manage = `${site}/${locale}/deadlines`;
    const html = `<!doctype html><html lang="${locale}"><body style="margin:0;background:#f1efea;font-family:Arial,Helvetica,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f1efea;padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
<tr><td style="background:#12305a;border-radius:12px 12px 0 0;padding:22px 28px;color:#ffffff;font-family:Georgia,serif;font-size:20px;font-weight:700;letter-spacing:1px">GETTHATDEGREE<div style="font-family:Arial,sans-serif;font-size:13px;font-weight:400;letter-spacing:0;color:#cadff5;margin-top:4px">${esc(t("Deadline reminder"))}</div></td></tr>
<tr><td style="background:#ffffff;border-radius:0 0 12px 12px;padding:28px">${body}</td></tr>
<tr><td style="padding:16px 8px;font-size:12px;color:#5f6368;text-align:center">${esc(t("You get this because you set a reminder for this date. To turn reminders off, sign in, open Deadlines and cancel them."))} <a href="${esc(manage)}" style="color:#5f6368">${esc(t("Open Deadlines"))}</a></td></tr>
</table></td></tr></table></body></html>`;
    return { subject: t("{date}: {label} at {university}", { date: when, label, university }), html };
  };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function resendSender(apiKey: string, from: string, http: typeof fetch = fetch, pause = wait) {
  return async ({ to, idempotencyKey, subject, html }: ReminderEmail): Promise<SendResult> => {
    for (let attempt = 0; ; attempt++) {
      let response: Response;
      try {
        response = await http("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
          body: JSON.stringify({ from, to, subject, html }),
          signal: AbortSignal.timeout(10_000),
        });
      } catch {
        return { result: "unknown" };
      }
      const reply = (await response.json().catch(() => null)) as { id?: string; name?: string } | null;
      if (response.ok) return { result: "sent", ref: reply?.id ?? null };
      // This key already delivered an email (its text differs only because time passed).
      if (response.status === 409 && reply?.name === "invalid_idempotent_request") return { result: "sent", ref: null };
      if (response.status === 429 && attempt < 3) {
        await pause(1000 * (attempt + 1));
        continue;
      }
      return { result: response.status < 500 && response.status !== 409 ? "refused" : "unknown" };
    }
  };
}
