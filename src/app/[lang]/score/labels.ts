// Words for grades, shared by the form and the results.

import type { T } from "@/i18n/translate";
import { levelsIn, maturaLevels, slotFor, type Slot } from "@/lib/score";
import type { ScoreCutoff, ScoreInput, ScoreSubject, ScoreTerm } from "@/lib/score-types";

export const subjectLabels: Record<ScoreSubject, string> = {
  bulgarian: "Bulgarian language and literature",
  mathematics: "Mathematics",
  biology: "Biology",
  chemistry: "Chemistry",
  physics: "Physics",
  informatics: "Informatics",
  "information-technology": "Information technology",
  geography: "Geography",
  history: "History",
  philosophy: "Philosophy",
  english: "English language",
  german: "German language",
  french: "French language",
  spanish: "Spanish language",
  russian: "Russian language",
  italian: "Italian language",
  "foreign-language": "Another foreign language",
  drawing: "Drawing",
  other: "Another exam",
};

export const levelText = (level: string, t: T) => (level === "profile" ? t("profile level") : level === "general" ? t("general level") : t("level {level}", { level }));

/** "Biology", or with the exam's official name when the subject alone isn't enough. */
export function subjectText(slot: Slot, t: T): string {
  if (!slot.subject) return t("Diploma average");
  if (slot.subject === "other") return t(slot.name ?? subjectLabels.other);
  const label = t(subjectLabels[slot.subject]);
  return slot.name && slot.name !== label ? `${label} (${maturaLevels.includes(slot.name) ? levelText(slot.name, t) : t(slot.name)})` : label;
}

/** The full name of a grade, e.g. "matura in Biology". */
export function slotText(slot: Slot, t: T): string {
  if (slot.kind === "diploma_average") return t("diploma average");
  const anyLanguage = slot.subject === "foreign-language" && !slot.name;
  const subject = anyLanguage ? t("a foreign language") : subjectText(slot, t);
  if (slot.kind === "matura") return t("matura: {subject}", { subject });
  if (slot.kind === "entrance_exam") return t("university exam: {subject}", { subject });
  return t("diploma: {subject}", { subject });
}

export function inputText(input: ScoreInput, universityId: string, t: T) {
  const levels = levelsIn(input);
  const slot = slotFor(input, universityId);
  if (!levels || levels.length < 2) return slotText(slot, t);
  // Several levels count: name the subject once and list them.
  return `${slotText({ ...slot, name: undefined }, t)} (${levels.map((l) => levelText(l, t)).join(", ")})`;
}

/** "3 × the best of: matura: Biology, university exam: Biology" */
export function termText(term: ScoreTerm, universityId: string, t: T, number: (n: number) => string) {
  const names = term.anyOf.map((i) => {
    const text = inputText(i, universityId, t);
    return i.min === undefined ? text : t("{grade} (at least {min})", { grade: text, min: number(i.min) });
  });
  const vars = { weight: number(term.weight), grades: names.join("; ") };
  return names.length === 1 ? t("{weight} × {grades}", vars) : t("{weight} × the best of: {grades}", vars);
}

/** The fixed part of a formula, which some universities subtract. */
export const constantText = (constant: number, t: T, number: (n: number) => string) =>
  constant < 0 ? t("− {n} points, the same for everyone", { n: number(-constant) }) : t("+ {n} points, the same for everyone", { n: number(constant) });

const quotaLabels = { state: "state-funded place", paid: "paid place", unknown: "" };
const groupLabels = { women: "women", men: "men", all: "" };
const modeLabels = { full_time: "full-time", part_time: "part-time", distance: "distance learning", unknown: "" };

/** Who a past score was for: round, kind of place, men or women, way of studying. */
export const cutoffText = (c: ScoreCutoff, t: T) =>
  [c.round, quotaLabels[c.quota], groupLabels[c.group], modeLabels[c.studyMode]].filter(Boolean).map((x) => t(x)).join(" · ");

/** Scores with the decimals they are published with, at least two. */
export const scoreNumber = (n: number, locale: string) => n.toLocaleString(locale === "bg" ? "bg-BG" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 3 });
/** Coefficients and points without padding: 3, 0.75. */
export const plainNumber = (n: number, locale: string) => n.toLocaleString(locale === "bg" ? "bg-BG" : "en-GB", { maximumFractionDigits: 4 });
export const gradeNumber = (n: number, scale: Slot["scale"], locale: string) => (scale === "six" ? scoreNumber(n, locale) : plainNumber(n, locale));
