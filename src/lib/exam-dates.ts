// Entrance exams at Bulgarian universities for the 2027 intake. The dates are in
// src/data/exam-dates.json, read from each university's own timetable; the source
// check looks for every one of them again (scripts/lib/exam-dates.mjs).

import data from "@/data/exam-dates.json";
import { getUniversity } from "@/lib/catalog";
import type { DeadlineItem } from "@/lib/deadlines";

export type ExamDate = { date: string; to?: string; place?: string };
export type SignUp = { id: string; label: string; from?: string; by: string; time?: string; /** When it isn't on the timetable's page. */ url?: string };
export type ExamTimetable = {
  universityId: string;
  /** The university's own timetable. */
  url: string;
  checkedAt: string;
  signUps: SignUp[];
  /** When the university gives a rule instead of dates. */
  signUpRule?: string;
  note?: string;
  exams: { name: string; dates: ExamDate[] }[];
};
/** No 2027 dates yet. `last`: what is known, with its year. */
export type PendingTimetable = { universityId: string; url: string; last?: string };

export const examTimetables = data.announced as ExamTimetable[];
export const pendingTimetables = data.pending as PendingTimetable[];
/** The day we last looked for timetables. */
export const pendingCheckedAt = "2026-12-29";

/** Overlapping days as one range: 6–8 and 7–10 are 6–10. */
function merged(dates: ExamDate[]) {
  const out: { date: string; to?: string }[] = [];
  for (const d of [...dates].sort((a, b) => a.date.localeCompare(b.date))) {
    const last = out.at(-1);
    if (last && d.date <= (last.to ?? last.date)) {
      const end = [last.to ?? last.date, d.to ?? d.date].sort()[1];
      if (end > last.date) last.to = end;
    } else out.push({ date: d.date, to: d.to });
  }
  return out;
}

/** Each month with exams: which universities, and on which days. */
export function examMonths() {
  const months = new Map<string, Map<string, ExamDate[]>>();
  for (const u of examTimetables)
    for (const d of u.exams.flatMap((e) => e.dates)) {
      const month = d.date.slice(0, 7);
      if (!months.has(month)) months.set(month, new Map());
      const byUniversity = months.get(month)!;
      const list = byUniversity.get(u.universityId) ?? [];
      if (!list.some((x) => x.date === d.date && x.to === d.to)) byUniversity.set(u.universityId, [...list, { date: d.date, to: d.to }]);
    }
  return [...months]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, byUniversity]) => ({ month, universities: [...byUniversity].map(([universityId, dates]) => ({ universityId, dates: merged(dates) })) }));
}

const PREFIX = "exams-";
export const isExamId = (id: string) => id.startsWith(PREFIX);

/** Last days to sign up, in the same shape as programme dates, for the calendar button. */
export function signUpDeadlines(id: string): DeadlineItem[] {
  const u = examTimetables.find((x) => `${PREFIX}${x.universityId}` === id);
  if (!u) return [];
  const { name } = getUniversity(u.universityId);
  return u.signUps.map((s) => ({
    id: s.id,
    label: s.label,
    date: s.by,
    kind: "test_booking",
    programme: { id, name },
    href: "/guides/entrance-exam-dates",
    universityName: name,
    time: s.time ?? null,
    timezone: s.time ? "Europe/Sofia" : null,
    intake: "2027/28",
    applicantCategory: "",
    sourceUrl: s.url ?? u.url,
    checkedAt: u.checkedAt,
  }));
}
export const signUpDeadline = (universityId: string, id: string) => signUpDeadlines(`${PREFIX}${universityId}`).find((d) => d.id === id)!;
