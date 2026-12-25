// Career-path engine (M3b). Transparent scoring, no black-box ML:
//   fit     = interests + school subjects + values + work style
//   outlook = job demand + pay + how AI is likely to change the work
//   rank    = fit × (1 + λ·outlook), with λ small so interests dominate.
// A diversity pass keeps several interest types and at least one vocational
// route in the top results (see docs/research/ai-era-careers.md §3).

import { careers, type Career, type WorkValue } from "@/lib/careers";
import type { AssessmentResult, CareerPrefs, GradeEntry, Riasec } from "@/lib/types";

export type FitBand = "strong" | "good" | "explore";

export type CareerMatch = {
  career: Career;
  fit: number;
  outlook: number;
  score: number;
  band: FitBand;
  /** Component contributions to fit, for "why this career?". Shares sum to 1. */
  why: { key: "interests" | "subjects" | "values" | "style"; share: number; detail: string; vars?: Record<string, string> }[];
};

const codes: Riasec[] = ["R", "I", "A", "S", "E", "C"];

function careerVector(c: Career) {
  const v: Record<Riasec, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  c.riasec.forEach((r, i) => (v[r] = 3 - i));
  return v;
}

function cosine(a: Record<Riasec, number>, b: Record<Riasec, number>) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const k of codes) {
    dot += a[k] * b[k];
    na += a[k] ** 2;
    nb += b[k] ** 2;
  }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

/** Centre interest scores so a flat profile doesn't match everything equally. */
function centred(scores: Record<Riasec, number>) {
  const mean = codes.reduce((s, k) => s + scores[k], 0) / codes.length;
  return Object.fromEntries(codes.map((k) => [k, Math.max(0, scores[k] - mean * 0.8)])) as Record<Riasec, number>;
}

function subjectFit(c: Career, grades: GradeEntry[]) {
  if (c.subjects.length === 0 || grades.length === 0) return { value: 0.5, strong: [] as string[] };
  const strong = c.subjects.filter((s) => grades.some((g) => g.subject.toLowerCase().startsWith(s.toLowerCase().slice(0, 5)) && g.grade >= 5));
  const known = c.subjects.filter((s) => grades.some((g) => g.subject.toLowerCase().startsWith(s.toLowerCase().slice(0, 5))));
  if (known.length === 0) return { value: 0.5, strong };
  return { value: 0.3 + 0.7 * (strong.length / known.length), strong };
}

function valuesFit(c: Career, values: WorkValue[]) {
  if (values.length === 0) return { value: 0.5, shared: [] as WorkValue[] };
  const shared = values.filter((v) => c.values.includes(v));
  return { value: shared.length / Math.min(values.length, 3), shared };
}

function styleFit(c: Career, style: CareerPrefs["style"]) {
  const keys = ["people", "hands", "outdoors", "structure"] as const;
  const diff = keys.reduce((s, k) => s + Math.abs(c.style[k] - style[k]), 0) / keys.length;
  return 1 - diff;
}

/** -1…1: demand in Bulgaria, shortages, pay and whether AI mostly helps or replaces. */
export function outlookScore(c: Career) {
  const demand = { growing: 1, stable: 0, shrinking: -1 }[c.outlook.bg] * 0.6 + { growing: 1, stable: 0, shrinking: -1 }[c.outlook.eu] * 0.4;
  const shortage = c.outlook.shortageBg ? 0.3 : 0;
  const pay = { below: -0.3, average: 0, above: 0.2, high: 0.35 }[c.pay.bg];
  const ai = { augment: 0.4, mixed: 0, automate: -0.6 }[c.ai.tendency];
  return Math.max(-1, Math.min(1, (demand + shortage + pay + ai) / 1.8));
}

export function matchCareers(assessment: AssessmentResult | null, prefs: CareerPrefs | null, grades: GradeEntry[]): CareerMatch[] {
  const interest = assessment ? centred(assessment.scores) : null;
  const weights = { interests: interest ? 0.45 : 0, subjects: 0.15, values: prefs ? 0.2 : 0, style: prefs ? 0.2 : 0 };
  const total = weights.interests + weights.subjects + weights.values + weights.style;
  const lambda = prefs?.futureLens ? 0.45 : 0.2;

  const results = careers.map((c) => {
    const parts = {
      interests: interest ? cosine(interest, careerVector(c)) : 0,
      subjects: subjectFit(c, grades),
      values: valuesFit(c, prefs?.values ?? []),
      style: prefs ? styleFit(c, prefs.style) : 0,
    };
    const weighted = {
      interests: weights.interests * parts.interests,
      subjects: weights.subjects * parts.subjects.value,
      values: weights.values * parts.values.value,
      style: weights.style * parts.style,
    };
    let fit = (weighted.interests + weighted.subjects + weighted.values + weighted.style) / total;
    if (prefs?.route === "vocational" && c.route !== "university") fit += 0.04;
    if (prefs?.route === "university" && c.route === "vocational") fit -= 0.04;
    fit = Math.max(0, Math.min(1, fit));

    const sum = Object.values(weighted).reduce((a, b) => a + b, 0) || 1;
    const why: CareerMatch["why"] = [];
    if (interest)
      why.push({
        key: "interests",
        share: weighted.interests / sum,
        detail: "Matches your {codes} interests",
        vars: { codes: c.riasec.filter((r) => assessment!.code.includes(r)).join("") || c.riasec[0] },
      });
    if (parts.subjects.strong.length)
      why.push({ key: "subjects", share: weighted.subjects / sum, detail: "You do well in {subjects}", vars: { subjects: parts.subjects.strong.join(", ") } });
    if (parts.values.shared.length)
      why.push({ key: "values", share: weighted.values / sum, detail: "Offers what you value", vars: { values: parts.values.shared.join(",") } });
    if (prefs) why.push({ key: "style", share: weighted.style / sum, detail: "Fits how you like to work" });

    const outlook = outlookScore(c);
    return { career: c, fit, outlook, score: fit * (1 + lambda * outlook), band: "explore" as FitBand, why: why.sort((a, b) => b.share - a.share) };
  });

  results.sort((a, b) => b.score - a.score);
  const reranked = diversify(results);
  const top = reranked[0]?.score ?? 1;
  for (const r of reranked) r.band = r.score >= top * 0.9 && r.fit >= 0.6 ? "strong" : r.fit >= 0.5 ? "good" : "explore";
  return reranked;
}

/**
 * Greedy re-ranking for the first 12 places: each further career sharing a
 * primary interest type costs a little, and a vocational route is guaranteed,
 * to widen horizons instead of confirming the same few jobs.
 */
function diversify(sorted: CareerMatch[]): CareerMatch[] {
  const pool = [...sorted];
  const picked: CareerMatch[] = [];
  const typeCount = new Map<Riasec, number>();
  while (picked.length < 12 && pool.length) {
    let bestIndex = 0;
    let best = -Infinity;
    pool.forEach((m, i) => {
      const penalty = (typeCount.get(m.career.riasec[0]) ?? 0) * 0.05;
      if (m.score - penalty > best) {
        best = m.score - penalty;
        bestIndex = i;
      }
    });
    const [m] = pool.splice(bestIndex, 1);
    picked.push(m);
    typeCount.set(m.career.riasec[0], (typeCount.get(m.career.riasec[0]) ?? 0) + 1);
  }
  if (!picked.some((m) => m.career.route !== "university")) {
    const voc = pool.findIndex((m) => m.career.route !== "university");
    if (voc >= 0) picked.splice(picked.length - 1, 1, pool.splice(voc, 1)[0]);
  }
  return [...picked, ...pool];
}

/** Share of a career's main tasks by how AI is likely to change them. */
export function taskMix(c: Career) {
  const n = c.tasks.length;
  const count = (mode: string) => c.tasks.filter((t) => t.mode === mode).length / n;
  return { human: count("human"), assisted: count("assisted"), automated: count("automated") };
}
