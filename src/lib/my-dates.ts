// Every date that belongs to one student: their programmes, scholarships and
// school, and the exams they entered in their profile.

import { deadlinesFor, scholarshipDeadlines, taskItems, type DeadlineItem } from "@/lib/deadlines";
import { schoolSteps } from "@/lib/school-steps";
import type { StudentState } from "@/lib/student-state";
import { datedTasks, taskTitle } from "@/lib/tasks";
import type { T } from "@/i18n/translate";

const base = { time: null, timezone: null, intake: "", applicantCategory: "" };

/** Exams with a date that the student has planned or booked. */
export function examItems({ details }: StudentState): DeadlineItem[] {
  return details.tests
    .filter((x) => x.status !== "taken" && x.date && x.test.trim())
    .map((x) => ({ ...base, id: `exam-${x.id}`, label: x.test.trim(), date: x.date!, kind: "own", programme: { id: "profile", name: "" }, href: "/profile#tests", universityName: "", sourceUrl: "", checkedAt: null }));
}

/** The maturas, for a student in grade 12 who hasn't started an application. After that they come from its checklist. */
function maturaItems(state: StudentState): DeadlineItem[] {
  if (state.details.grade !== 12 || state.applications.length > 0) return [];
  return schoolSteps
    .filter((s) => s.on)
    .map((s) => ({ ...base, id: `school:${s.id}`, label: s.title, date: s.on!, kind: "step", programme: { id: "school", name: "At your school" }, href: "/tests", universityName: "Bulgaria", sourceUrl: s.source, checkedAt: s.checkedAt ?? null }));
}

export const myProgrammes = (state: StudentState) => [...new Set([...state.shortlist, ...state.applications.map((a) => a.programmeId)])];

/** Oldest first, past dates included. */
export function myDates(state: StudentState, today: string, t: T): DeadlineItem[] {
  const seen = new Set<string>();
  return [
    ...deadlinesFor(myProgrammes(state)),
    ...scholarshipDeadlines(state.savedScholarships),
    ...taskItems(datedTasks(state, today).map((task) => ({ ...task, title: taskTitle(task, t) }))),
    ...maturaItems(state),
    ...examItems(state),
  ]
    .filter((d) => {
      // Every application has the same school steps: one matura is one date.
      if (d.universityName !== "Bulgaria") return true;
      const key = `${d.date}:${d.label}`;
      return !seen.has(key) && Boolean(seen.add(key));
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}
