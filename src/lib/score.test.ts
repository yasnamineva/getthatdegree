import { describe, expect, it } from "vitest";
import { bestCase, differenceFrom, evaluateFormula, finishingSlots, gradeNeeded, parseGrade, parseKey, slotFor, slotKey, slotsFor, topScore } from "@/lib/score";
import type { ScoreCutoff, ScoreFormula, ScoreInput, ScoreOption } from "@/lib/score-types";

const matura = (subject: ScoreInput["subject"], extra: Partial<ScoreInput> = {}): ScoreInput => ({ kind: "matura", subject, ...extra });
const exam = (subject: ScoreInput["subject"], extra: Partial<ScoreInput> = {}): ScoreInput => ({ kind: "entrance_exam", subject, ...extra });
const diploma = (subject: ScoreInput["subject"]): ScoreInput => ({ kind: "diploma_subject", subject });
const average: ScoreInput = { kind: "diploma_average" };

const formula = (options: ScoreOption[], maxScore = 36): ScoreFormula => ({
  id: "f", universityId: "uni", specialties: ["Тест"], fieldIds: ["computing"], programmeIds: [], academicYear: "2027/28",
  maxScore, options, notes: [], cutoffs: [], evidence: [], status: "sourced", checkedAt: "2026-12-24",
});
const key = (input: ScoreInput, uni = "uni") => slotKey(slotFor(input, uni));
const grades = (...entries: [ScoreInput, number, string?][]) => Object.fromEntries(entries.map(([i, g, uni]) => [key(i, uni), g]));

// 3 × (exam or matura in maths) + maths and Bulgarian from the diploma, or 2 × any language matura instead.
const two = formula(
  [
    { id: "maths", label: "Maths", terms: [{ weight: 3, anyOf: [exam("mathematics"), matura("mathematics", { min: 4 })] }, { weight: 1, anyOf: [diploma("mathematics")] }, { weight: 1, anyOf: [diploma("bulgarian")] }] },
    { id: "language", label: "Language", terms: [{ weight: 2, anyOf: [matura("foreign-language")] }, { weight: 1, anyOf: [diploma("mathematics")] }, { weight: 1, anyOf: [diploma("bulgarian")] }] },
  ],
  30,
);
const school: [ScoreInput, number][] = [[diploma("mathematics"), 5], [diploma("bulgarian"), 6]];

describe("evaluateFormula", () => {
  it("uses the best grade in each part and says which one", () => {
    const r = evaluateFormula(two, grades([exam("mathematics"), 5.2], [matura("mathematics"), 5.5], ...school));
    expect(r.status).toBe("complete");
    expect(r.score).toBe(27.5);
    expect(r.best.terms[0].used).toMatchObject({ grade: 5.5, slot: { kind: "matura", subject: "mathematics" } });
  });

  it("picks the option with the highest score", () => {
    const r = evaluateFormula(two, grades([matura("mathematics"), 4], [matura("german"), 6], ...school));
    expect(r.best.option.id).toBe("maths");
    expect(evaluateFormula(two, grades([matura("mathematics"), 3.5], [matura("german"), 6], ...school)).best.option.id).toBe("language");
  });

  it("does not count a grade under the minimum, and says so", () => {
    const r = evaluateFormula(two, grades([matura("mathematics"), 3.99], ...school));
    expect(r).toMatchObject({ status: "incomplete", score: null });
    const only = formula([two.options[0]]);
    const low = evaluateFormula(only, grades([matura("mathematics"), 3.99], ...school));
    expect(low.status).toBe("below_min");
    expect(low.best.terms[0].belowMin).toMatchObject({ grade: 3.99, min: 4 });
    expect(evaluateFormula(only, grades([matura("mathematics"), 4], ...school)).score).toBe(23);
  });

  it("never swaps a diploma grade, or another university's exam, for the exam asked for", () => {
    const only = formula([two.options[0]]);
    expect(evaluateFormula(only, grades(...school)).missing).toEqual([two.options[0].terms[0].anyOf]);
    expect(evaluateFormula(only, grades([exam("mathematics"), 6, "other"], ...school)).status).toBe("incomplete");
  });

  it("takes any language, but only of the same kind", () => {
    const f = formula([{ id: "l", label: "L", terms: [{ weight: 1, anyOf: [matura("foreign-language")] }] }], 6);
    expect(evaluateFormula(f, grades([matura("english"), 4], [matura("russian"), 5], [diploma("german"), 6])).score).toBe(5);
    expect(evaluateFormula(f, grades([matura("history"), 6])).score).toBeNull();
  });

  it("keeps differently named exams and different scales apart", () => {
    const f = formula([{ id: "n", label: "N", terms: [{ weight: 0.06, anyOf: [exam("other", { name: "Тест", scale: "points100" })] }] }], 6);
    expect(evaluateFormula(f, grades([exam("other", { name: "Друг тест", scale: "points100" }), 90])).score).toBeNull();
    expect(evaluateFormula(f, grades([exam("other", { name: "Тест" }), 6])).score).toBeNull();
    expect(evaluateFormula(f, grades([exam("other", { name: "Тест", scale: "points100" }), 85])).score).toBe(5.1);
  });

  it("takes any level of a matura unless the formula names one", () => {
    const profile = matura("mathematics", { name: "профилирана подготовка" });
    const any = formula([{ id: "a", label: "A", terms: [{ weight: 1, anyOf: [matura("mathematics")] }] }], 6);
    const named = formula([{ id: "a", label: "A", terms: [{ weight: 1, anyOf: [profile] }] }], 6);
    expect(evaluateFormula(any, grades([profile, 5])).score).toBe(5);
    expect(evaluateFormula(named, grades([profile, 5])).score).toBe(5);
    expect(evaluateFormula(named, grades([matura("mathematics"), 5])).score).toBeNull();
  });

  it("reads the level from each university's own wording", () => {
    const one = (subject: ScoreInput["subject"], name: string) => formula([{ id: "a", label: "A", terms: [{ weight: 1, anyOf: [matura(subject, { name })] }] }], 6);
    const at = (subject: string, level: string) => ({ [`matura|${subject}|six||${level}`]: 5 });
    expect(evaluateFormula(one("english", "ниво B1 или B1.1"), at("english", "B1.1")).score).toBe(5);
    expect(evaluateFormula(one("english", "ДЗИ по английски език на ниво B1"), at("english", "B1.1")).score).toBeNull();
    expect(evaluateFormula(one("foreign-language", "ДЗИ по профилиращ учебен предмет: Чужд език"), at("german", "B2")).score).toBe(5);
    expect(evaluateFormula(one("foreign-language", "ДЗИ по профилиращ учебен предмет: Чужд език"), at("german", "B1")).score).toBeNull();
    expect(evaluateFormula(one("biology", "ДЗИ по биология, общозадължителна подготовка"), at("biology", "general")).score).toBe(5);
    expect(evaluateFormula(one("history", "ДЗИ по профилиращ учебен предмет: История и цивилизации"), at("history", "profile")).score).toBe(5);
    expect(evaluateFormula(one("other", "Предприемачество"), grades([matura("other", { name: "ДЗИ по предприемачество" }), 5])).score).toBe(5);
    expect(evaluateFormula(one("other", "Предприемачество"), grades([matura("other", { name: "Друг изпит" }), 5])).score).toBeNull();
  });

  it("adds the constant and clears floating-point noise", () => {
    const f = formula([{ id: "c", label: "C", constant: 0.1, terms: [{ weight: 0.1, anyOf: [average] }, { weight: 0.2, anyOf: [average] }] }]);
    expect(evaluateFormula(f, grades([average, 3])).score).toBe(1);
  });
});

describe("best case and maximum", () => {
  it("gives the maximum with top grades everywhere", () => {
    expect(topScore(two)).toBe(30);
    expect(bestCase(two, {})).toBe(30);
  });
  it("keeps entered grades and fills the rest", () => {
    expect(bestCase(two, grades(...school))).toBe(29);
    expect(bestCase(two, grades([exam("mathematics"), 4], ...school))).toBe(23);
  });
  it("is null when an entered grade rules out the only way", () => {
    expect(bestCase(formula([{ id: "a", label: "A", terms: [{ weight: 1, anyOf: [matura("biology", { min: 5 })] }] }]), grades([matura("biology"), 4]))).toBeNull();
  });
});

describe("gradeNeeded", () => {
  const k = key(matura("mathematics"));
  it("finds the lowest grade that reaches the target", () => {
    const r = gradeNeeded(two, grades(...school), k, 26);
    expect(r).toEqual({ status: "needs", grade: 5 });
    expect(gradeNeeded(two, grades(...school), k, 26.01)).toEqual({ status: "needs", grade: 5.01 });
  });
  it("never suggests a grade under the minimum", () => {
    expect(gradeNeeded(two, grades(...school), k, 12)).toEqual({ status: "needs", grade: 4 });
  });
  it("says when the target is already reached, out of reach, or other grades are missing", () => {
    expect(gradeNeeded(two, grades([exam("mathematics"), 6], ...school), k, 25)).toEqual({ status: "reached" });
    expect(gradeNeeded(two, grades(...school), k, 29.5)).toEqual({ status: "out_of_reach", best: 29 });
    expect(gradeNeeded(two, {}, k, 20)).toEqual({ status: "incomplete" });
  });
  it("uses whole points on a 100-point exam", () => {
    const e = exam("mathematics", { scale: "points100" });
    expect(gradeNeeded(formula([{ id: "p", label: "P", terms: [{ weight: 0.3, anyOf: [e] }] }], 30), {}, key(e), 20)).toEqual({ status: "needs", grade: 67 });
  });
  it("offers only inputs that finish the score alone", () => {
    expect(finishingSlots(two, {})).toEqual([]);
    expect(finishingSlots(two, grades(...school)).map((s) => `${s.kind} ${s.subject}`)).toEqual(["entrance_exam mathematics", "matura mathematics", "matura foreign-language"]);
  });
});

it("lists each input once and offers every language", () => {
  const slots = slotsFor([two, two]);
  expect(new Set(slots.map(slotKey)).size).toBe(slots.length);
  expect(slots.filter((s) => s.kind === "matura")).toHaveLength(8);
  for (const s of slots) expect(slotKey(parseKey(slotKey(s)))).toBe(slotKey(s));
});

it("reads grades with a comma and rejects what isn't a grade", () => {
  expect(parseGrade("5,50", "six")).toBe(5.5);
  expect(parseGrade("6.01", "six")).toBeNull();
  expect(parseGrade("85", "points100")).toBe(85);
  expect(parseGrade("", "six")).toBeNull();
  expect(parseGrade("1e1", "points100")).toBeNull();
});

it("compares with a past score without rounding surprises", () => {
  expect(differenceFrom(22.95, { score: 22.5 } as ScoreCutoff)).toBe(0.45);
});
