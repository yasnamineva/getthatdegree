// Works out admission scores (бал) from the published formulas. No text and no
// data in here: the page and the tests bring both.
//
// A grade is stored under a key that says exactly what it is, so a grade never
// counts for something else: a diploma grade is not a matura, and one
// university's own exam is not another's.

import type { ScoreCutoff, ScoreFormula, ScoreInput, ScoreOption, ScoreSubject, ScoreTerm } from "@/lib/score-types";

export type Slot = {
  kind: ScoreInput["kind"];
  subject?: ScoreSubject;
  name?: string;
  scale: "six" | "points100";
  /** Set for entrance exams only. */
  universityId?: string;
};

/** Grade by slot key. */
export type Grades = Record<string, number>;

export const languageSubjects: ScoreSubject[] = ["english", "german", "french", "spanish", "italian", "russian"];
const isLanguage = (s: ScoreSubject | undefined) => s === "foreign-language" || (s !== undefined && languageSubjects.includes(s));

export const scaleRange = { six: { min: 2, max: 6, step: 0.01 }, points100: { min: 0, max: 100, step: 1 } } as const;

/** The level of a matura, stored as the slot's name. Languages use the European levels, other subjects profile or general. */
export const maturaLevels = ["profile", "general", "B2.1", "B2", "B1.1", "B1"];

/** The levels an official matura name allows; null when it names none. */
export function levelsIn(input: ScoreInput): string[] | null {
  if (input.kind !== "matura" || input.subject === "other" || !input.name) return null;
  const european = [...new Set(input.name.replaceAll("В", "B").match(/B[12](\.1)?/g))];
  if (european.length) return european;
  // For a language, general education ends at B1; the other levels are profile ones.
  if (/профил/i.test(input.name)) return isLanguage(input.subject) ? ["B2", "B2.1", "B1.1"] : ["profile"];
  if (/общообразоват|общозадълж/i.test(input.name)) return isLanguage(input.subject) ? ["B1"] : ["general"];
  return null;
}

// Two exams every university accepts under a slightly different name.
const sameExam: [RegExp, string][] = [
  [/предприемачество/i, "ДЗИ по предприемачество"],
  [/професионална квалификация/i, "държавен изпит за професионална квалификация"],
];

function examName(input: ScoreInput): string | undefined {
  if (!input.name) return undefined;
  if (input.kind === "matura" && input.subject === "other") return sameExam.find(([pattern]) => pattern.test(input.name!))?.[1] ?? input.name.trim();
  return levelsIn(input)?.[0] ?? input.name.trim();
}

export function slotFor(input: ScoreInput, universityId: string): Slot {
  const name = examName(input);
  return {
    kind: input.kind,
    ...(input.kind !== "diploma_average" && input.subject && { subject: input.subject }),
    ...(name && { name }),
    scale: input.scale ?? "six",
    ...(input.kind === "entrance_exam" && { universityId }),
  };
}

export const slotKey = (s: Slot) => [s.kind, s.subject ?? "", s.scale, s.universityId ?? "", s.name ?? ""].join("|");

export function parseKey(key: string): Slot {
  const [kind, subject, scale, universityId, ...name] = key.split("|");
  return {
    kind: kind as Slot["kind"],
    ...(subject && { subject: subject as ScoreSubject }),
    scale: scale as Slot["scale"],
    ...(universityId && { universityId }),
    ...(name.join("|") && { name: name.join("|") }),
  };
}

/** Whether a grade entered for `slot` counts for `input`. */
export function accepts(input: ScoreInput, universityId: string, slot: Slot): boolean {
  const wanted = slotFor(input, universityId);
  if (slotKey(wanted) === slotKey(slot)) return true;
  if (slot.kind !== wanted.kind || slot.scale !== wanted.scale || slot.universityId !== wanted.universityId) return false;
  const anyLanguage = wanted.subject === "foreign-language" && isLanguage(slot.subject);
  if (slot.subject !== wanted.subject && !anyLanguage) return false;
  if (wanted.subject === "other") return false;
  // A matura without a level in the formula counts at any level; a named level needs exactly that one.
  if (wanted.kind === "matura") {
    const levels = levelsIn(input);
    return levels ? levels.includes(slot.name ?? "") : !wanted.name || anyLanguage;
  }
  return anyLanguage && (!wanted.name || !slot.name || slot.name === wanted.name);
}

export type Used = { slot: Slot; grade: number };
export type TermResult = {
  term: ScoreTerm;
  /** The best grade that counts here. */
  used?: Used;
  /** weight × grade; 0 while nothing counts. */
  points: number;
  /** The best grade entered here that is under the university's minimum; only set when nothing counts. */
  belowMin?: Used & { min: number };
};
export type OptionResult = {
  option: ScoreOption;
  terms: TermResult[];
  /** Null until every part has a grade that counts. */
  score: number | null;
};
export type FormulaResult = {
  /** complete: `best` holds the score. below_min: a grade is too low and nothing else entered replaces it. */
  status: "complete" | "incomplete" | "below_min";
  /** The highest-scoring complete option, or else the one closest to complete. */
  best: OptionResult;
  score: number | null;
  /** What each part of `best` still needs: any one input per entry. */
  missing: ScoreInput[][];
};

/** Universities publish two or three decimals; this only clears floating-point noise. */
export const roundScore = (n: number) => Math.round((n + Number.EPSILON) * 1000) / 1000;

function evaluateTerm(term: ScoreTerm, universityId: string, entered: Used[]): TermResult {
  let used: Used | undefined;
  let belowMin: TermResult["belowMin"];
  for (const input of term.anyOf)
    for (const e of entered) {
      if (!accepts(input, universityId, e.slot)) continue;
      if (input.min !== undefined && e.grade < input.min) {
        if (!belowMin || e.grade > belowMin.grade) belowMin = { ...e, min: input.min };
      } else if (!used || e.grade > used.grade) used = e;
    }
  return { term, points: used ? term.weight * used.grade : 0, ...(used ? { used } : belowMin && { belowMin }) };
}

function evaluateOption(option: ScoreOption, universityId: string, entered: Used[]): OptionResult {
  const terms = option.terms.map((term) => evaluateTerm(term, universityId, entered));
  const total = terms.reduce((sum, t) => sum + t.points, option.constant ?? 0);
  return { option, terms, score: terms.every((t) => t.used) ? roundScore(total) : null };
}

const enteredFrom = (grades: Grades): Used[] => Object.entries(grades).map(([key, grade]) => ({ slot: parseKey(key), grade }));

export function evaluateFormula(formula: ScoreFormula, grades: Grades): FormulaResult {
  const entered = enteredFrom(grades);
  const results = formula.options.map((o) => evaluateOption(o, formula.universityId, entered));
  const open = (r: OptionResult) => r.terms.filter((t) => !t.used).length;
  const low = (r: OptionResult) => r.terms.filter((t) => t.belowMin).length;
  const complete = results.filter((r) => r.score !== null);
  const best = complete.length
    ? complete.reduce((a, b) => (b.score! > a.score! ? b : a))
    : results.reduce((a, b) => (open(b) < open(a) || (open(b) === open(a) && low(b) < low(a)) ? b : a));
  return {
    status: best.score !== null ? "complete" : low(best) ? "below_min" : "incomplete",
    best,
    score: best.score,
    missing: best.terms.filter((t) => !t.used).map((t) => t.term.anyOf),
  };
}

const top = (input: ScoreInput) => scaleRange[input.scale ?? "six"].max;
const termTop = (term: ScoreTerm) => term.weight * Math.max(...term.anyOf.map(top));

/** The score with the best possible grade everywhere. Should equal the published maximum. */
export const topScore = (formula: ScoreFormula) =>
  roundScore(Math.max(...formula.options.map((o) => o.terms.reduce((sum, t) => sum + termTop(t), o.constant ?? 0))));

/** The highest score still open if everything not entered yet gets the top grade. Null when entered grades rule out every option. */
export function bestCase(formula: ScoreFormula, grades: Grades): number | null {
  const entered = enteredFrom(grades);
  const totals = formula.options.flatMap((o) => {
    let total = o.constant ?? 0;
    for (const term of o.terms) {
      const result = evaluateTerm(term, formula.universityId, entered);
      const open = term.anyOf.filter((i) => !entered.some((e) => accepts(i, formula.universityId, e.slot)));
      if (!result.used && open.length === 0) return [];
      total += result.used ? result.points : term.weight * Math.max(...open.map(top));
    }
    return [roundScore(total)];
  });
  return totals.length ? Math.max(...totals) : null;
}

/** Inputs that would finish the score on their own: the last open part of any option. */
export function finishingSlots(formula: ScoreFormula, grades: Grades): Slot[] {
  const entered = enteredFrom(grades);
  const slots = new Map<string, Slot>();
  for (const o of formula.options) {
    const open = evaluateOption(o, formula.universityId, entered).terms.filter((t) => !t.used);
    if (open.length !== 1) continue;
    for (const input of open[0].term.anyOf) {
      const slot = slotFor(input, formula.universityId);
      if (!(slotKey(slot) in grades)) slots.set(slotKey(slot), slot);
    }
  }
  return [...slots.values()];
}

export type GradeNeeded =
  /** The target is reached without this grade. */
  | { status: "reached" }
  | { status: "needs"; grade: number }
  /** Even the top grade gives less than the target. */
  | { status: "out_of_reach"; best: number }
  /** Other grades are missing too. */
  | { status: "incomplete" };

/** The lowest grade in one input that reaches the target score, with the other grades as entered. */
export function gradeNeeded(formula: ScoreFormula, grades: Grades, key: string, target: number): GradeNeeded {
  const others = Object.fromEntries(Object.entries(grades).filter(([k]) => k !== key));
  const without = evaluateFormula(formula, others).score;
  if (without !== null && without >= target) return { status: "reached" };
  const { min, max, step } = scaleRange[parseKey(key).scale];
  const gradeAt = (i: number) => Math.round((min + i * step) * 100) / 100;
  const scoreAt = (i: number) => evaluateFormula(formula, { ...others, [key]: gradeAt(i) }).score;
  let high = Math.round((max - min) / step);
  const best = scoreAt(high);
  if (best === null) return { status: "incomplete" };
  if (best < target) return { status: "out_of_reach", best };
  // A higher grade never lowers the score, so halving the range finds the lowest one that works.
  let low = 0;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    const s = scoreAt(middle);
    if (s !== null && s >= target) high = middle;
    else low = middle + 1;
  }
  return { status: "needs", grade: gradeAt(low) };
}

/** Every grade the student may enter for these formulas, once each. */
export function slotsFor(formulas: ScoreFormula[]): Slot[] {
  const slots = new Map<string, Slot>();
  const add = (s: Slot) => slots.set(slotKey(s), s);
  for (const f of formulas)
    for (const input of f.options.flatMap((o) => o.terms.flatMap((t) => t.anyOf))) {
      const slot = slotFor(input, f.universityId);
      const levels = levelsIn(input) ?? [undefined];
      const subjects = slot.subject === "foreign-language" ? languageSubjects : [];
      for (const subject of subjects) for (const name of levels) add({ ...slot, subject, name });
      // A formula that lists its languages by name has no room for another one.
      if (slot.subject !== "foreign-language" || !slot.name || levelsIn(input)) for (const name of levels) add({ ...slot, name: name ?? slot.name });
    }
  return [...slots.values()];
}

/** The year an academic year starts in: "2026/27" → 2026. */
export const startYear = (academicYear: string) => Number(academicYear.slice(0, 4));

/** How far a score is from a past lowest admitted score; negative means below it. */
export const differenceFrom = (score: number, cutoff: ScoreCutoff) => roundScore(score - cutoff.score);

/** A typed grade as a number: "5,50" and "5.50" both work. Null when it isn't a grade on this scale. */
export function parseGrade(text: string, scale: Slot["scale"]): number | null {
  const clean = text.trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(clean)) return null;
  const n = Number(clean);
  return n >= scaleRange[scale].min && n <= scaleRange[scale].max ? n : null;
}
