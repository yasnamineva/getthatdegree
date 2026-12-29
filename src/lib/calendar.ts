// One deadline as a calendar event: a link that opens Google Calendar, and a
// file address for Apple Calendar and Outlook (src/app/api/calendar). The file
// has a real address because phones open that in the calendar app, while a file
// made inside the page often can't be opened.

import { scholarshipDeadlines, confirmedDates, timeText, type DeadlineItem } from "@/lib/deadlines";
import { getProgramme } from "@/lib/catalog";
import { isExamId, signUpDeadlines } from "@/lib/exam-dates";
import type { Locale } from "@/i18n/config";
import type { T } from "@/i18n/translate";

export type CalendarEntry = { title: string; date: string; details: string; /** Missing for dates only the student's browser knows. */ file?: string };

/** More programmes than any university shares one deadline for. */
export const MAX_PROGRAMMES = 60;

/** Scholarships and entrance exams aren't programmes: their own name is enough. */
const hasOwnName = (d: DeadlineItem) => d.programme.id.startsWith("scholarship-") || isExamId(d.programme.id);

/** `ids`: every programme that shares this deadline, the date's own programme first. */
export function calendarEntry(d: DeadlineItem, t: T, locale: Locale, ids: string[] = [d.programme.id]): CalendarEntry {
  if (d.kind === "own") return { title: d.label, date: d.date, details: t("You added this date in your profile on GetThatDegree.") };
  if (d.kind === "step" || d.kind === "task") {
    const details = [
      ...(d.kind === "task" ? [t("Our suggestion, not an official deadline.")] : []),
      d.checkedAt ? t("Checked on {date}. Confirm on the official source: {url}", { date: d.checkedAt, url: d.sourceUrl }) : d.sourceUrl,
    ];
    return { title: `${t(d.label)} (${t(d.programme.name)})`, date: d.date, details: details.join("\n") };
  }
  const names = ids.map((id) => t(getProgramme(id)?.name ?? d.programme.name));
  const title = hasOwnName(d)
    ? `${t(d.programme.name)}: ${isExamId(d.programme.id) ? t("last day, {what}", { what: t(d.label) }) : t(d.label)}`
    : names.length === 1
      ? `${t(d.universityName)}: ${t(d.label)} (${names[0]})`
      : `${t(d.universityName)}: ${t(d.label)}`;
  const details = [
    ...(names.length > 1 ? [names.join(", ")] : []),
    ...(d.applicantCategory ? [t("For: {who}", { who: t(d.applicantCategory) })] : []),
    timeText(d, t),
    t("Checked on {date}. Confirm on the official source: {url}", { date: d.checkedAt ?? "", url: d.sourceUrl }),
  ].join("\n");
  return { title, date: d.date, details, file: `/api/calendar/${locale}/${ids.join(",")}/${encodeURIComponent(d.id)}` };
}

/** The confirmed date behind a file address, or null when the address is wrong or the date is no longer confirmed. */
export function findDeadline(ids: string[], dateId: string): DeadlineItem | null {
  if (ids.length === 0 || ids.length > MAX_PROGRAMMES) return null;
  if (ids.length === 1 && ids[0].startsWith("scholarship-")) return scholarshipDeadlines([ids[0].slice("scholarship-".length)]).find((d) => d.id === dateId) ?? null;
  if (ids.length === 1 && isExamId(ids[0])) return signUpDeadlines(ids[0]).find((d) => d.id === dateId) ?? null;
  const programmes = ids.map(getProgramme);
  const first = programmes[0];
  if (!first || programmes.some((p) => p?.universityId !== first.universityId)) return null;
  return confirmedDates(first).find((d) => d.id === dateId) ?? null;
}
