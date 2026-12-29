// Bulgarian exams: matura dates from the ministry's order, and which maturas
// count towards a score, counted from the formulas on /score.
import { scoreFormulas } from "@/lib/scores";
import type { ScoreSubject } from "@/lib/score-types";

export const maturaSource = {
  title: "Заповед № РД09-3343 от 31.08.2026 г. на министъра на образованието и науката",
  url: "https://www.mon.bg/nfs/2026/08/grafik-dzi-2026-2027-27082026-31082026.pdf",
  checkedAt: "2026-12-29",
};

export const maturaDates: { label: string; from: string; to?: string; time?: string }[] = [
  { label: "Sign up for the maturas at your school", from: "2027-02-04", to: "2027-02-19" },
  { label: "Matura in Bulgarian Language and Literature", from: "2027-05-19", time: "8:30" },
  { label: "Second compulsory matura", from: "2027-05-21", time: "8:30" },
  { label: "Extra maturas of your choice", from: "2027-05-26", to: "2027-06-02" },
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
