// Weekly parent digest (ROADMAP §14, after SCOIR / Crimson parent updates).
// One pure builder used by the preview on /parent and by the weekly email
// (src/app/api/cron/digest). Read-only summary: no grades or letter text.

import { uniName } from "@/lib/university-name";
import { isSubmitted, statusLabel } from "@/lib/application-status";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { getCareer } from "@/lib/careers";
import { formatDate } from "@/lib/format";
import { nextAction, overallStrength, strength } from "@/lib/readiness";
import { completeState, type StudentState } from "@/lib/student-state";
import { isLate, isOpenApplication, taskTitle, tasksFor } from "@/lib/tasks";
import type { T } from "@/i18n/translate";

export { completeState };

export type Digest = {
  name: string;
  strength: number;
  applications: { university: string; programme: string; status: string }[];
  deadlines: { date: string; university: string; label: string; days: number }[];
  /** Universities without a confirmed upcoming application deadline. */
  unconfirmed: string[];
  overdue: number;
  dueThisWeek: number;
  next: string;
  shortlistCount: number;
  careers: string[];
  /** True when there is nothing worth emailing about. */
  quiet: boolean;
};

const DEADLINE_WINDOW_DAYS = 21;

export function buildDigest(saved: Partial<StudentState>, today: string, t: T, locale: string): Digest {
  const state = completeState(saved);
  const axes = strength(state);
  const open = state.applications.filter(isOpenApplication);
  const horizon = new Date(Date.parse(`${today}T00:00:00Z`) + DEADLINE_WINDOW_DAYS * 86_400_000).toISOString().slice(0, 10);
  const weekEnd = new Date(Date.parse(`${today}T00:00:00Z`) + 7 * 86_400_000).toISOString().slice(0, 10);

  const deadlines: Digest["deadlines"] = [];
  const unconfirmed: string[] = [];
  let overdue = 0;
  let dueThisWeek = 0;
  for (const a of open) {
    const p = getProgramme(a.programmeId);
    if (!p) continue;
    // Once submitted, the application deadline no longer concerns the family.
    const submitted = isSubmitted(a.status);
    if (!submitted && !p.deadlines.some((d) => d.kind === "application" && d.date >= today)) unconfirmed.push(uniName(getUniversity(p.universityId).name, t));
    for (const d of p.deadlines) {
      if (submitted && d.kind === "application") continue;
      if (d.date >= today && d.date <= horizon) {
        deadlines.push({
          date: formatDate(d.date, locale),
          university: uniName(getUniversity(p.universityId).name, t),
          label: t(d.label),
          days: Math.round((Date.parse(d.date) - Date.parse(today)) / 86_400_000),
        });
      }
    }
    for (const task of tasksFor(state, a, today)) {
      if (task.done || !task.due || task.superseded) continue;
      if (isLate(task, today)) overdue++;
      else if (task.due <= weekEnd) dueThisWeek++;
    }
  }
  deadlines.sort((x, y) => x.days - y.days);

  const action = nextAction(state, today);
  const next = action.detailVars ? taskTitle({ title: action.detail, titleVars: action.detailVars }, t) : t(action.detail);

  const applications = state.applications
    .map((a) => {
      const p = getProgramme(a.programmeId);
      return p ? { university: uniName(getUniversity(p.universityId).name, t), programme: p.name, status: t(statusLabel(a)) } : null;
    })
    .filter((x) => x !== null);

  return {
    name: state.profile?.name?.split(" ")[0] ?? "",
    strength: overallStrength(axes),
    applications,
    deadlines: deadlines.slice(0, 6),
    unconfirmed: [...new Set(unconfirmed)],
    overdue,
    dueThisWeek,
    next,
    shortlistCount: state.shortlist.length,
    careers: state.savedCareers.map((id) => getCareer(id)).filter((c) => c !== undefined).map((c) => t(c.title)),
    quiet: applications.length === 0 && state.shortlist.length === 0 && state.savedCareers.length === 0,
  };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Email-safe HTML (tables, inline styles) in the site's colours. */
export function digestHtml(d: Digest, t: T, siteUrl: string, locale: string) {
  const who = d.name ? esc(d.name) : esc(t("your child"));
  const row = (left: string, right = "") =>
    `<tr><td style="padding:10px 0;border-bottom:1px solid #e6e4df;font-size:15px;color:#171717">${left}</td><td style="padding:10px 0;border-bottom:1px solid #e6e4df;font-size:14px;color:#5f6368;text-align:right;white-space:nowrap">${right}</td></tr>`;
  const section = (title: string, body: string) =>
    `<h2 style="margin:28px 0 8px;font-family:Georgia,serif;font-size:19px;color:#12305a">${esc(title)}</h2>${body}`;

  const alerts =
    d.overdue > 0
      ? `<p style="margin:16px 0 0;padding:12px 16px;border-radius:10px;background:#fbeaf6;color:#b82e9c;font-weight:600">${esc(t("{n} overdue tasks", { n: d.overdue }))}</p>`
      : "";

  const body = [
    `<p style="margin:0;font-size:16px;color:#171717">${esc(t("Here's {name}'s week on GetThatDegree.", { name: d.name || t("your child") }))}</p>`,
    alerts,
    section(t("How much is prepared"), `<p style="margin:0;font-size:32px;font-weight:700;color:#1d4e89;font-family:Georgia,serif">${d.strength}%</p><p style="margin:4px 0 0;font-size:13px;color:#5f6368">${esc(t("Shows how much is prepared. It isn't a chance of admission."))}</p>`),
    section(t("Next step"), `<p style="margin:0;font-size:15px;color:#171717">${esc(d.next)}</p>`),
    d.deadlines.length
      ? section(
          t("Deadlines in the next three weeks"),
          `<table width="100%" cellpadding="0" cellspacing="0">${d.deadlines.map((x) => row(`<strong>${esc(x.university)}</strong><br/><span style="color:#5f6368">${esc(x.label)}</span>`, esc(x.date))).join("")}</table>`,
        )
      : "",
    d.unconfirmed.length
      ? section(t("Deadlines still to confirm"), `<p style="margin:0;font-size:15px;color:#171717">${esc(t("We don't have a confirmed upcoming deadline for {names}. Check the official site together.", { names: d.unconfirmed.join(", ") }))}</p>`)
      : "",
    d.applications.length
      ? section(t("Applications"), `<table width="100%" cellpadding="0" cellspacing="0">${d.applications.map((a) => row(`${esc(a.university)} · ${esc(a.programme)}`, esc(a.status))).join("")}</table>`)
      : "",
    d.careers.length ? section(t("Careers they're exploring"), `<p style="margin:0;font-size:15px;color:#171717">${esc(d.careers.join(", "))}</p>`) : "",
    `<p style="margin:32px 0 0"><a href="${siteUrl}/${locale}/parent" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#1d4e89;color:#ffffff;font-weight:600;text-decoration:none">${esc(t("Open the parent view"))}</a></p>`,
    `<p style="margin:24px 0 0;font-size:13px;color:#5f6368">${esc(t("Talk it through together, but let them decide. You can suggest programmes from the parent view."))}</p>`,
  ].join("");

  return `<!doctype html><html lang="${locale}"><body style="margin:0;background:#f1efea;font-family:Arial,Helvetica,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f1efea;padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
<tr><td style="background:#12305a;border-radius:12px 12px 0 0;padding:22px 28px;color:#ffffff;font-family:Georgia,serif;font-size:20px;font-weight:700;letter-spacing:1px">GETTHATDEGREE<div style="font-family:Arial,sans-serif;font-size:13px;font-weight:400;letter-spacing:0;color:#cadff5;margin-top:4px">${esc(t("Weekly update for parents"))} · ${who}</div></td></tr>
<tr><td style="background:#ffffff;border-radius:0 0 12px 12px;padding:28px">${body}</td></tr>
<tr><td style="padding:16px 8px;font-size:12px;color:#5f6368;text-align:center">${esc(t("You receive this because you approved your child's GetThatDegree account. Turn it off in the parent view."))}</td></tr>
</table></td></tr></table></body></html>`;
}
