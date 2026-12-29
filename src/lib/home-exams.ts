// Bulgarian exams: matura dates from the ministry's order, and which maturas
// count towards a score, counted from the formulas on /score.
import { matura } from "@/lib/matura";
import { scoreFormulas } from "@/lib/scores";
import type { ScoreSubject } from "@/lib/score-types";

export { maturaSource } from "@/lib/matura";

export const maturaDates: { label: string; from: string; to?: string; time?: string }[] = [
  { label: "Sign up for the maturas at your school", from: matura.signUpFrom, to: matura.signUpTo },
  { label: "Matura in Bulgarian Language and Literature", from: matura.bulgarian, time: "8:30" },
  { label: "Second compulsory matura", from: matura.second, time: "8:30" },
  { label: "Extra maturas of your choice", from: matura.extraFrom, to: matura.extraTo },
];

const subjectNames: Partial<Record<ScoreSubject, string>> = {
  bulgarian: "Bulgarian Language and Literature",
  mathematics: "Mathematics",
  biology: "Biology",
  chemistry: "Chemistry",
  physics: "Physics",
  geography: "Geography",
  history: "History",
  informatics: "Informatics",
  "information-technology": "Information Technology",
};

export const formulaUniversities = new Set(scoreFormulas.map((f) => f.universityId)).size;

/** For each matura subject: at how many of the universities whose rules we hold it can count towards a score. */
export const maturaUse = Object.entries(subjectNames)
  .map(([subject, name]) => ({
    name,
    universities: new Set(
      scoreFormulas
        .filter((f) => f.options.some((o) => o.terms.some((term) => term.anyOf.some((i) => i.kind === "matura" && i.subject === subject))))
        .map((f) => f.universityId),
    ).size,
  }))
  .sort((a, b) => b.universities - a.universities || a.name.localeCompare(b.name));
