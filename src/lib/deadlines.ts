// Dates for the student's programmes (instructions §5.5). Only dates an
// official page confirms for the exact intake count as deadlines; everything
// else goes on a separate "still to confirm" list and never into a calendar.

import { getProgramme, getUniversity } from "@/lib/catalog";
import { isStaleDate, type DateRecord, type DateType } from "@/lib/evidence";
import { getScholarship } from "@/lib/scholarships";
import type { T } from "@/i18n/translate";
import type { Programme } from "@/lib/types";

/** Confirmed for this intake, with a source. */
export function isConfirmedDate(d: DateRecord) {
  return d.status === "confirmed" && d.date !== null && d.evidence.length > 0 && !d.conflict;
}

/** A confirmed official date, an official date from the student's checklist ("step"), or a suggested one ("task"). */
export type DeadlineItem = {
  id: string;
  label: string;
  date: string;
  kind: DateType | "step" | "task" | "own";
  /** What the date belongs to. For a scholarship: `scholarship-<id>` and its name. */
  programme: Pick<Programme, "id" | "name">;
  /** Page on this site that explains it; a programme's own page when missing. */
  href?: string;
  universityName: string;
  /** "HH:MM", only when the source states it. */
  time: string | null;
  timezone: string | null;
  intake: string;
  applicantCategory: string;
  /** The record's own remark about this date. */
  note?: string;
  sourceUrl: string;
  /** Null for the student's own tasks. */
  checkedAt: string | null;
};

const programmesFor = (ids: string[]) => ids.map(getProgramme).filter((p): p is Programme => Boolean(p));

export function confirmedDates(programme: Programme): DeadlineItem[] {
  return (programme.record?.dates ?? []).filter(isConfirmedDate).map((d) => ({
    id: d.id,
    label: d.label,
    date: d.date!,
    kind: d.type,
    programme,
    universityName: getUniversity(programme.universityId).name,
    time: d.time,
    timezone: d.timezone,
    intake: d.intake,
    applicantCategory: d.applicantCategory,
    note: d.note,
    sourceUrl: d.evidence[0].url,
    checkedAt: d.evidence[0].checkedAt,
  }));
}

export function deadlinesFor(programmeIds: string[]): DeadlineItem[] {
  return programmesFor(programmeIds)
    .flatMap(confirmedDates)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Dates of the scholarships in the student's plan, in the same shape as programme dates. */
export function scholarshipDeadlines(ids: string[]): DeadlineItem[] {
  return ids.flatMap((id) => {
    const s = getScholarship(id);
    if (!s) return [];
    return s.dates.filter(isConfirmedDate).map((d) => ({
      id: d.id,
      label: d.label,
      date: d.date!,
      kind: d.type,
      programme: { id: `scholarship-${s.id}`, name: s.name },
      href: `/scholarships/${s.id}`,
      universityName: s.provider,
      time: d.time,
      timezone: d.timezone,
      intake: d.intake,
      applicantCategory: d.applicantCategory,
      note: d.note,
      sourceUrl: d.evidence[0].url,
      checkedAt: d.evidence[0].checkedAt,
    }));
  });
}

export const deadlineHref = (d: DeadlineItem) => d.href ?? `/programmes/${d.programme.id}`;

/** The next confirmed date that hasn't passed. */
export function nextDeadline(programme: Programme, today: string) {
  return deadlinesFor([programme.id]).find((d) => d.date >= today);
}

/** Checked too long ago to rely on without looking again. */
export const isStaleItem = (d: DeadlineItem, today: string) => d.checkedAt !== null && isStaleDate(d.checkedAt, today);

export type OpenDateReason = "no_record" | "passed" | "conflict" | "not_published" | "estimated" | "user_reported" | "unverified";

export const openDateReasons: Record<OpenDateReason, string> = {
  no_record: "We haven't checked this programme's dates yet.",
  passed: "The confirmed deadline for this intake has passed. We don't have a later one.",
  conflict: "Official pages disagree about this date.",
  not_published: "The date for this intake isn't published yet, or we couldn't find it.",
  estimated: "Only an estimate so far.",
  user_reported: "Reported by a student, not confirmed by an official page.",
  unverified: "We couldn't confirm this date on an official page.",
};

export type OpenDate = {
  id: string;
  programme: Programme;
  universityName: string;
  label: string;
  reason: OpenDateReason;
  /** Only for estimates: shown as such, never used for planning. */
  estimate?: string;
  conflict?: string;
  note?: string;
  /** The official page to check. */
  url: string;
};

/** Dates we can't confirm. Every programme without a confirmed application deadline appears here. */
export function datesToConfirm(programmeIds: string[], today?: string): OpenDate[] {
  return programmesFor(programmeIds).flatMap((programme) => openDates(programme, today));
}

export function openDates(programme: Programme, today?: string): OpenDate[] {
  const record = programme.record;
  const base = { programme, universityName: getUniversity(programme.universityId).name };
  if (!record) return [{ ...base, id: "application-deadline", label: "Application deadline", reason: "no_record", url: programme.sourceUrl }];
  const open: OpenDate[] = record.dates
    .filter((d) => !isConfirmedDate(d))
    .map((d) => ({
      ...base,
      id: d.id,
      label: d.label,
      reason: d.conflict ? "conflict" : d.date === null ? "not_published" : d.status === "estimated" || d.status === "user_reported" ? d.status : "unverified",
      estimate: d.status === "estimated" ? (d.date ?? undefined) : undefined,
      conflict: d.conflict,
      note: d.note,
      url: d.evidence[0]?.url ?? record.admissionsUrl,
    }));
  const closing = record.dates.filter((d) => d.type === "application_close");
  if (today && closing.length > 0 && closing.every((d) => isConfirmedDate(d) && d.date! < today))
    open.unshift({ ...base, id: "application-deadline", label: "Application deadline", reason: "passed", note: closing.at(-1)!.note, url: closing.at(-1)!.evidence[0].url });
  if (closing.length === 0)
    open.unshift({ ...base, id: "application-deadline", label: "Application deadline", reason: "unverified", url: record.admissionsUrl });
  return open;
}

export const deadlineKindLabels: Record<DeadlineItem["kind"], string> = {
  application_open: "Applications open",
  application_close: "Apply by",
  document_upload: "Documents by",
  payment: "Payment by",
  scholarship: "Scholarship",
  housing: "Housing",
  test_booking: "Admission test",
  selection: "Selection",
  decision: "Decision",
  enrolment: "Enrolment",
  step: "Official date",
  task: "Suggested date",
  own: "Your date",
};

/** Time and zone as the source states them; never assumes the end of the day. */
export function timeText(d: Pick<DeadlineItem, "time" | "timezone">, t: T) {
  if (d.time) return d.timezone ? `${d.time} (${d.timezone})` : `${d.time}, ${t("time zone not stated")}`;
  return d.timezone ? `${t("time not stated")} (${d.timezone})` : t("time and time zone not stated");
}

/** Dated checklist tasks (see src/lib/tasks.ts) as calendar items. Titles are expected already translated. */
export function taskItems(tasks: { id: string; programmeId: string; title: string; due?: string; kind?: string; dueKind?: string; source?: { url: string; checkedAt?: string } }[]): DeadlineItem[] {
  return tasks.flatMap((task) => {
    const programme = getProgramme(task.programmeId);
    if (!programme || !task.due) return [];
    const official = task.dueKind === "official";
    const school = task.kind === "school";
    return [
      {
        id: task.id,
        label: task.title,
        date: task.due,
        kind: official ? ("step" as const) : ("task" as const),
        programme: school ? { id: programme.id, name: "At your school" } : programme,
        href: `/applications/${programme.id}`,
        universityName: school ? "Bulgaria" : getUniversity(programme.universityId).name,
        time: null,
        timezone: null,
        intake: programme.intake,
        applicantCategory: "",
        sourceUrl: task.source?.url ?? programme.sourceUrl,
        checkedAt: (official && task.source?.checkedAt) || null,
      },
    ];
  });
}

const escapeIcs = (text: string) => text.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");

/** RFC 5545 lines are at most 75 bytes; Cyrillic letters take two. */
function fold(line: string) {
  const encoder = new TextEncoder();
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 74) {
      out.push(current);
      current = " ";
      bytes = 1;
    }
    current += char;
    bytes += size;
  }
  return [...out, current].join("\r\n");
}

/** All-day iCalendar events, importable into Google, Apple or Outlook calendars. */
export function toIcs(items: DeadlineItem[], stamp: string, t: T = (key, vars) => (vars ? key.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k])) : key)) {
  const compact = (iso: string) => iso.replaceAll("-", "");
  const nextDay = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const events = items.map((d) => {
    const own = d.kind === "task";
    const mine = d.kind === "own";
    const label = own || mine ? d.label : t(d.label);
    const alarm = (trigger: string) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escapeIcs(label)}`, `TRIGGER:${trigger}`, "END:VALARM"];
    const description = mine
      ? [t("You added this date in your profile on GetThatDegree.")]
      : own
      ? [t("Suggested by GetThatDegree as a safety buffer. Not an official deadline."), d.universityName, d.sourceUrl]
      : [
          [t(deadlineKindLabels[d.kind]), d.universityName, d.intake, d.applicantCategory].filter(Boolean).join(" · "),
          timeText(d, t),
          ...(d.note ? [t(d.note)] : []),
          d.checkedAt ? t("Checked on {date}. Confirm on the official source: {url}", { date: d.checkedAt, url: d.sourceUrl }) : d.sourceUrl,
          ...(isStaleItem(d, stamp) ? [t("Checked more than a month ago: check it again.")] : []),
        ];
    return [
      "BEGIN:VEVENT",
      `UID:${d.programme.id}-${slug(d.id)}@getthatdegree.com`,
      `DTSTAMP:${compact(stamp)}T000000Z`,
      `DTSTART;VALUE=DATE:${compact(d.date)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(d.date))}`,
      `SUMMARY:${escapeIcs(mine ? label : `[${own ? t("Suggested") : t("Official")}] ${label}${d.programme.name ? ` — ${t(d.programme.name)}` : ""}`)}`,
      `DESCRIPTION:${escapeIcs(description.join("\n"))}`,
      // Suggested dates are a buffer already, so only real ones ring: at 9:00, 14 and 3 days before.
      ...(own ? [] : [...alarm("-P13DT15H"), ...alarm("-P2DT15H")]),
      "END:VEVENT",
    ]
      .map(fold)
      .join("\r\n");
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GetThatDegree//Deadlines//EN", ...events, "END:VCALENDAR", ""].join("\r\n");
}

/** One all-day event with reminders at 9:00, 14 and 3 days before. */
export function toIcsEvent(e: { title: string; date: string; details: string }, uid: string, stamp: string) {
  const nextDay = new Date(Date.parse(`${e.date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  // The event starts at midnight, so 9:00 fourteen days before is 13 days and 15 hours earlier.
  const alarm = (trigger: string) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escapeIcs(e.title)}`, `TRIGGER:${trigger}`, "END:VALARM"];
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GetThatDegree//Deadlines//EN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}@getthatdegree.com`,
    `DTSTAMP:${stamp.replaceAll("-", "")}T000000Z`,
    `DTSTART;VALUE=DATE:${e.date.replaceAll("-", "")}`,
    `DTEND;VALUE=DATE:${nextDay.replaceAll("-", "")}`,
    `SUMMARY:${escapeIcs(e.title)}`,
    `DESCRIPTION:${escapeIcs(e.details)}`,
    "TRANSP:TRANSPARENT",
    ...alarm("-P13DT15H"),
    ...alarm("-P2DT15H"),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].map(fold).join("\r\n");
}
