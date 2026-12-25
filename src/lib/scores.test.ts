// Checks the researched formulas themselves, so a slip in the data can't reach a student.

import { describe, expect, it } from "vitest";
import bg from "@/i18n/bg";
import { getProgramme, universities } from "@/lib/catalog";
import { fields } from "@/lib/fields";
import type { Evidence } from "@/lib/evidence";
import { evaluateFormula, scaleRange, slotFor, slotKey, startYear, topScore } from "@/lib/score";
import { scoreSubjects, type ScoreFormula } from "@/lib/score-types";
import { scoreFormulas } from "@/lib/scores";

const known = new Set(universities.map((u) => u.id));
const fieldIds = new Set<string>(fields.map((f) => f.id));
const inputs = (f: ScoreFormula) => f.options.flatMap((o) => o.terms.flatMap((t) => t.anyOf));
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** One line per problem, so a failing test reads as a to-do list. */
const problems = (check: (f: ScoreFormula) => (string | false | undefined | null)[]) =>
  scoreFormulas.flatMap((f) => check(f).filter(Boolean).map((p) => `${f.id}: ${p}`));
const evidenceProblems = (what: string, list: Evidence[]) =>
  list.length === 0
    ? [`${what} has no evidence`]
    : list.flatMap((e) => [
        !e.excerpt?.trim() && `${what} has evidence without an excerpt`,
        !/^https?:\/\//.test(e.url) && `${what} has a bad link: ${e.url}`,
        !isDate(e.checkedAt) && `${what} has a bad check date`,
        e.tier > 2 && `${what} rests on an unofficial source`,
      ]);

describe("admission formulas", () => {
  it("have unique ids", () => {
    const ids = scoreFormulas.map((f) => f.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("belong to universities, programmes and fields we know", () => {
    expect(
      problems((f) => [
        !known.has(f.universityId) && `unknown university ${f.universityId}`,
        ...f.programmeIds.map((id) => {
          const p = getProgramme(id);
          return !p ? `unknown programme ${id}` : p.universityId !== f.universityId && `${id} belongs to ${p.universityId}`;
        }),
        f.fieldIds.length === 0 && "no field",
        ...f.fieldIds.map((id) => !fieldIds.has(id) && `unknown field ${id}`),
        f.specialties.length === 0 && "no speciality",
      ]),
    ).toEqual([]);
  });

  it("rest on official pages with the exact words", () => {
    expect(problems((f) => [...evidenceProblems("formula", f.evidence), !isDate(f.checkedAt) && "bad checkedAt", ...f.cutoffs.flatMap((c) => evidenceProblems(`${c.specialty} ${c.academicYear}`, c.evidence))])).toEqual([]);
  });

  it("have usable inputs and positive weights", () => {
    expect(
      problems((f) => [
        f.options.length === 0 && "no options",
        new Set(f.options.map((o) => o.id)).size !== f.options.length && "two options share an id",
        ...f.options.flatMap((o) => [
          o.terms.length === 0 && `${o.id} has no terms`,
          ...o.terms.flatMap((t) => [!(t.weight > 0) && `${o.id} has weight ${t.weight}`, t.anyOf.length === 0 && `${o.id} has an empty term`]),
        ]),
        ...inputs(f).flatMap((i) => [
          i.kind !== "diploma_average" && !scoreSubjects.includes(i.subject!) && `unknown subject ${i.subject}`,
          i.subject === "other" && !i.name && "an \"other\" exam without its official name",
          i.min !== undefined && (i.min < scaleRange[i.scale ?? "six"].min || i.min > scaleRange[i.scale ?? "six"].max) && `minimum ${i.min} is not on the scale`,
        ]),
        !/^\d{4}\/\d{2}$/.test(f.academicYear) && `academic year ${f.academicYear}`,
      ]),
    ).toEqual([]);
  });

  it("reach the published maximum with top grades", () => {
    expect(
      problems((f) => {
        const best = Object.fromEntries(inputs(f).map((i) => [slotKey(slotFor(i, f.universityId)), scaleRange[i.scale ?? "six"].max]));
        const score = evaluateFormula(f, best).score;
        return [Math.abs((score ?? 0) - f.maxScore) > 0.01 && `top grades give ${score}, maximum says ${f.maxScore}`, Math.abs(topScore(f) - f.maxScore) > 0.01 && `topScore gives ${topScore(f)}`];
      }),
    ).toEqual([]);
  });

  it("hold only past results as lowest admitted scores", () => {
    const today = new Date().toISOString().slice(0, 4);
    expect(
      problems((f) =>
        f.cutoffs.flatMap((c) => [
          !(c.score > 0 && c.score <= f.maxScore) && `${c.specialty} ${c.academicYear}: ${c.score} is outside 0 to ${f.maxScore}`,
          !/^\d{4}\/\d{2}$/.test(c.academicYear) && `academic year ${c.academicYear}`,
          startYear(c.academicYear) > Number(today) && `${c.specialty}: a result for ${c.academicYear} can't exist yet`,
        ]),
      ),
    ).toEqual([]);
  });

  it("have Bulgarian for every English string shown", () => {
    const text = scoreFormulas.flatMap((f) => [...f.options.map((o) => o.label), ...f.notes, ...f.cutoffs.map((c) => c.round)]);
    expect([...new Set(text)].filter((s) => s && !bg[s])).toEqual([]);
  });
});
