import { homeCountry } from "@/lib/home-country";
import type { LanguageTestId, ProfileDetails } from "@/lib/types";

/** What a number field accepts. Both ends count. */
export type NumberLimit = { min: number; max: number; decimals: number; step?: number };

const { min, max } = homeCountry.gradeScale;
export const numberLimits = {
  grade: { min, max, decimals: 2 },
  /** Yearly amounts in euros: above the dearest programmes we list. */
  money: { min: 0, max: 200_000, decimals: 0 },
  /** Admission scores differ by university; the database accepts the same range. */
  admissionScore: { min: 1, max: 1000, decimals: 2 },
} satisfies Record<string, NumberLimit>;

/** Longest text a field accepts, by how much it is meant to hold. */
export const textLimits = { name: 80, title: 160, line: 300, note: 2000, section: 10_000, letter: 30_000, email: 254, phone: 20 } as const;

/** Tests with a numeric result. TOEFL gave 0–120 until January 2026 and 1–6 since; both are still valid. */
const languageScores: Partial<Record<LanguageTestId, NumberLimit>> = {
  ielts: { min: 1, max: 9, decimals: 1, step: 0.5 },
  toefl: { min: 1, max: 120, decimals: 1, step: 0.5 },
  cambridge: { min: 80, max: 230, decimals: 0 },
  pte: { min: 10, max: 90, decimals: 0 },
  duolingo: { min: 10, max: 160, decimals: 0, step: 5 },
};

const european = ["A1", "A2", "B1", "B2", "C1", "C2"].map((label, i) => ({ value: i + 1, label }));
/** Tests whose result is a level. The number is what we store. */
const languageLevels: Partial<Record<LanguageTestId, { value: number; label: string }[]>> = {
  testdaf: [3, 4, 5].map((value) => ({ value, label: `TDN ${value}` })),
  dsh: [1, 2, 3].map((value) => ({ value, label: `DSH-${value}` })),
  goethe: european,
  "delf-dalf": european,
  dele: european,
  cils: european,
  nt2: [
    { value: 1, label: "I (B1)" },
    { value: 2, label: "II (B2)" },
  ],
};

export const languageScoreLimit = (test: LanguageTestId) => languageScores[test];
export const languageLevelsOf = (test: LanguageTestId) => languageLevels[test];

export function fits(n: number, limit: NumberLimit) {
  if (!Number.isFinite(n) || n < limit.min || n > limit.max) return false;
  const inSteps = (size: number) => Math.abs(n / size - Math.round(n / size)) < 1e-6;
  return inSteps(limit.step ?? 10 ** -limit.decimals);
}

export function validLanguageScore(test: LanguageTestId, score: number) {
  const levels = languageLevels[test];
  if (levels) return levels.some((l) => l.value === score);
  // The older TOEFL scale has whole points only.
  return fits(score, languageScores[test]!) && !(test === "toefl" && score > 6 && !Number.isInteger(score));
}

/** The result as written on the certificate; null when it isn't filled in yet. */
export function languageResult(c: { test: LanguageTestId; score: number }) {
  if (!validLanguageScore(c.test, c.score)) return null;
  return languageLevels[c.test]?.find((l) => l.value === c.score)?.label ?? String(c.score);
}

/** Known scales of admission tests, found by the name the student typed. The first match counts. */
const testScales: [RegExp, NumberLimit][] = [
  [/матур|дзи|изпит|matura|exam/i, { min: 0, max: 100, decimals: 2 }],
  [/\bucat\b/i, { min: 900, max: 2700, decimals: 0 }],
  [/\blnat\b/i, { min: 0, max: 42, decimals: 0 }],
  [/\b(tmua|esat)\b/i, { min: 1, max: 9, decimals: 1 }],
  [/\b(tolc|imat)\b/i, { min: 0, max: 100, decimals: 2 }],
  [/\bsat\b/i, { min: 400, max: 1600, decimals: 0 }],
  [/\bact\b/i, { min: 1, max: 36, decimals: 0 }],
  [/\bgmat\b/i, { min: 205, max: 805, decimals: 0 }],
  [/\bgre\b/i, { min: 260, max: 340, decimals: 0 }],
];
export const testScoreLimit = (name: string): NumberLimit => testScales.find(([pattern]) => pattern.test(name))?.[1] ?? { min: 0, max: 3000, decimals: 2 };

/** The text to show after typing, or null when the change isn't allowed: letters, a minus sign, too many digits or a number that is too high. */
export function acceptNumberText(raw: string, limit: NumberLimit): string | null {
  const text = raw.replace(/\s/g, "");
  if (text === "") return "";
  const whole = String(Math.trunc(limit.max)).length;
  const pattern = limit.decimals ? new RegExp(`^\\d{1,${whole}}([.,]\\d{0,${limit.decimals}})?$`) : new RegExp(`^\\d{1,${whole}}$`);
  if (!pattern.test(text) || toNumber(text)! > limit.max) return null;
  return text;
}

export function toNumber(text: string) {
  return text === "" ? undefined : Number(text.replace(",", "."));
}

/** "words": no digits. "mixed": anything, but at least one letter. "phone": digits, spaces and + ( ) - only. */
export type TextKind = "words" | "mixed" | "phone";
export function acceptText(raw: string, kind: TextKind) {
  if (kind === "words") return raw.replace(/[^\p{L}\p{M}\s.,'’()/-]/gu, "");
  if (kind === "phone") return raw.replace(/[^\d\s+()-]/g, "").replace(/(?!^)\+/g, "");
  return raw;
}
export function textFits(text: string, kind: TextKind) {
  const clean = text.trim();
  if (clean === "") return true;
  return kind === "phone" ? /^\+?[\d\s()-]+$/.test(clean) && clean.replace(/\D/g, "").length >= 6 : /\p{L}/u.test(clean);
}

export const dateFits = (iso: string, from: string, to: string) => iso >= from && iso <= to;

/** The same day, some years earlier or later. */
export function shiftYears(iso: string, years: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() + years);
  return d.toISOString().slice(0, 10);
}

const amount = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? Math.min(numberLimits.money.max, Math.max(0, Math.round(n))) : undefined);

/** Saved plans can hold numbers from before the limits existed: drop what can't be true. */
export function cleanDetails(details: ProfileDetails): ProfileDetails {
  const { averageGrade, ...rest } = details;
  return {
    ...rest,
    ...(averageGrade !== undefined && fits(averageGrade, { ...numberLimits.grade, decimals: 6 }) && { averageGrade }),
    grades: (details.grades ?? []).filter((g) => fits(g.grade, { ...numberLimits.grade, decimals: 6 })),
    languages: (details.languages ?? []).map((c) => (validLanguageScore(c.test, c.score) ? c : { ...c, score: 0 })),
    tests: (details.tests ?? []).map((x) => {
      if (x.score === undefined) return x;
      const n = toNumber(x.score);
      return n !== undefined && fits(n, testScoreLimit(x.test)) ? x : { ...x, score: undefined };
    }),
  };
}

export function cleanBudget<T extends Record<string, unknown> | null>(budget: T): T {
  return budget && "familyBudget" in budget ? { ...budget, familyBudget: amount(budget.familyBudget) } : budget;
}
