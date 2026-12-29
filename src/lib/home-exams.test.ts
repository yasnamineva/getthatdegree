import { describe, expect, it } from "vitest";
import bg from "@/i18n/bg";
import { universities } from "@/lib/catalog";
import { examNames } from "@/lib/exam-names";
import { formulaUniversities, maturaDates, maturaUse } from "@/lib/home-exams";

describe("Bulgarian exams", () => {
  it("have a Bulgarian name", () => {
    expect([...examNames, ...maturaDates.map((d) => d.label), ...maturaUse.map((m) => m.name)].filter((n) => !bg[n])).toEqual([]);
  });
  it("counts a matura at no more universities than we hold rules for", () => {
    for (const m of maturaUse) expect(m.universities, m.name).toBeGreaterThan(0);
    for (const m of maturaUse) expect(m.universities, m.name).toBeLessThanOrEqual(formulaUniversities);
  });
});

it("every Bulgarian university has a Bulgarian name", () => {
  expect(universities.filter((u) => u.country === "Bulgaria" && !bg[u.name]).map((u) => u.name)).toEqual([]);
  expect(universities.filter((u) => !bg[u.city]).map((u) => u.city)).toEqual([]);
});
