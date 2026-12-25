// Moves diploma grades between the profile, where a subject is free text, and
// the calculator, where it is one of the subjects the formulas know.

import type { T } from "@/i18n/translate";
import { slotFor, slotKey } from "@/lib/score";
import type { ScoreSubject } from "@/lib/score-types";
import type { GradeEntry, ProfileDetails } from "@/lib/types";
import { subjectLabels } from "./labels";

// The profile keeps the subject in the language it was typed in.
const names: Partial<Record<ScoreSubject, string[]>> = {
  bulgarian: ["bulgarian", "bulgarian language and literature", "български", "български език", "български език и литература"],
  mathematics: ["mathematics", "maths", "математика"],
  biology: ["biology", "биология", "биология и здравно образование"],
  chemistry: ["chemistry", "химия", "химия и опазване на околната среда"],
  physics: ["physics", "физика", "физика и астрономия"],
  informatics: ["informatics", "информатика"],
  "information-technology": ["information technology", "информационни технологии"],
  geography: ["geography", "география", "география и икономика"],
  history: ["history", "история", "история и цивилизации"],
  philosophy: ["philosophy", "философия"],
  english: ["english", "english language", "английски", "английски език"],
  german: ["german", "german language", "немски", "немски език"],
  french: ["french", "french language", "френски", "френски език"],
  spanish: ["spanish", "spanish language", "испански", "испански език"],
  russian: ["russian", "russian language", "руски", "руски език"],
  italian: ["italian", "italian language", "италиански", "италиански език"],
};
const subjectOf = (text: string) => (Object.keys(names) as ScoreSubject[]).find((s) => names[s]!.includes(text.trim().toLowerCase()));

export const averageKey = slotKey(slotFor({ kind: "diploma_average" }, ""));
const subjectKey = (subject: ScoreSubject) => slotKey(slotFor({ kind: "diploma_subject", subject }, ""));

/** Profile grades by slot key. */
export function fromProfile(details: ProfileDetails): Record<string, number> {
  const grades: Record<string, number> = {};
  if (details.averageGrade !== undefined) grades[averageKey] = details.averageGrade;
  for (const g of details.grades) {
    const subject = subjectOf(g.subject);
    if (subject) grades[subjectKey(subject)] = g.grade;
  }
  return grades;
}

/** What to save so the profile holds these diploma grades; null when it already does. Other profile grades stay as they are. */
export function toProfile(details: ProfileDetails, grades: Record<string, number>, t: T): Pick<ProfileDetails, "averageGrade" | "grades"> | null {
  const before = fromProfile(details);
  const changed = (key: string) => grades[key] !== undefined && grades[key] !== before[key];
  const subjects = (Object.keys(names) as ScoreSubject[]).filter((s) => changed(subjectKey(s)));
  if (subjects.length === 0 && !changed(averageKey)) return null;
  const list: GradeEntry[] = details.grades.map((g) => {
    const subject = subjectOf(g.subject);
    return subject && subjects.includes(subject) ? { ...g, grade: grades[subjectKey(subject)] } : g;
  });
  for (const s of subjects) if (!(subjectKey(s) in before)) list.push({ subject: t(subjectLabels[s]), grade: grades[subjectKey(s)] });
  return { averageGrade: grades[averageKey] ?? details.averageGrade, grades: list };
}
