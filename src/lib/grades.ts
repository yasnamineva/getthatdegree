// School averages (успех, 2–6 in Bulgaria) and rough foreign equivalents. Every
// conversion here is indicative: universities apply their own rules. The scale
// defaults to the home country's.

import { homeCountry, type BandedGradeScale, type GradeScale } from "@/lib/home-country";

const home: BandedGradeScale = homeCountry.gradeScale;

export type GradeBand = "excellent" | "very good" | "good" | "average";

/** Official Bulgarian descriptors: Отличен 5.50+, Много добър 4.50+, Добър 3.50+, Среден 3.00+. */
export function gradeBand(avg: number, { bands }: BandedGradeScale = home): GradeBand {
  if (avg >= bands.excellent) return "excellent";
  if (avg >= bands.veryGood) return "very good";
  if (avg >= bands.good) return "good";
  return "average";
}

/** Both numbers must be on the same scale. */
export function meetsMinGrade(avg: number | undefined, min: number | undefined) {
  if (min === undefined) return true;
  if (avg === undefined) return false;
  return avg >= min;
}

/**
 * German grade via the modified Bavarian formula with Nmax the best grade and
 * Nmin the lowest pass (6 and 3 in Bulgaria), truncated to one decimal as German universities do.
 */
export function toGermanGrade(avg: number, { max, pass }: GradeScale = home) {
  const raw = 1 + (3 * (max - avg)) / (max - pass);
  const clamped = Math.min(4, Math.max(1, raw));
  return Math.floor(clamped * 10) / 10;
}

/** Rough US GPA following common credential-evaluator letter bands. */
export function toUsGpa(avg: number, { pass, bands }: BandedGradeScale = home) {
  if (avg >= bands.excellent) return 4.0;
  if (avg >= bands.veryGood) return 3.0 + (avg - bands.veryGood) / (bands.excellent - bands.veryGood);
  if (avg >= bands.good) return 2.0 + (avg - bands.good) / (bands.veryGood - bands.good);
  return 1.0 + Math.max(0, avg - pass) / (bands.good - pass);
}

const ukDescriptions: Record<GradeBand, string> = {
  excellent: "Competitive for selective UK courses (roughly A*AA–AAA range)",
  "very good": "Competitive for many UK courses (roughly AAB–BBB range)",
  good: "Meets requirements at some UK universities (roughly BBC–CCC range)",
  average: "Below typical UK entry requirements; consider a foundation year",
};

export function gradeEquivalents(avg: number, scale: BandedGradeScale = home) {
  const band = gradeBand(avg, scale);
  return {
    band,
    german: toGermanGrade(avg, scale),
    usGpa: Math.round(toUsGpa(avg, scale) * 10) / 10,
    uk: ukDescriptions[band],
  };
}
