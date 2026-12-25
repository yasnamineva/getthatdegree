import { describe, expect, it } from "vitest";
import { gradeBand, gradeEquivalents, meetsMinGrade, toGermanGrade, toUsGpa } from "@/lib/grades";
import { homeCountries } from "@/lib/home-country";

// The Bulgarian rules written out by hand, as they were before the scale became a parameter.
const before = {
  band: (avg: number) => (avg >= 5.5 ? "excellent" : avg >= 4.5 ? "very good" : avg >= 3.5 ? "good" : "average"),
  german: (avg: number) => Math.floor(Math.min(4, Math.max(1, 1 + (3 * (6 - avg)) / (6 - 3))) * 10) / 10,
  usGpa: (avg: number) => (avg >= 5.5 ? 4 : avg >= 4.5 ? 3 + (avg - 4.5) : avg >= 3.5 ? 2 + (avg - 3.5) : 1 + Math.max(0, avg - 3) * 2),
};
const everyAverage = Array.from({ length: 401 }, (_, i) => (200 + i) / 100);

describe("Bulgarian grades", () => {
  it("gives the same result as before for every average from 2.00 to 6.00", () => {
    for (const avg of everyAverage) {
      expect(gradeBand(avg), `band of ${avg}`).toBe(before.band(avg));
      expect(toGermanGrade(avg), `German grade of ${avg}`).toBe(before.german(avg));
      expect(toUsGpa(avg), `GPA of ${avg}`).toBe(before.usGpa(avg));
      expect(gradeEquivalents(avg)).toMatchObject({ band: before.band(avg), german: before.german(avg), usGpa: Math.round(before.usGpa(avg) * 10) / 10 });
    }
  });

  it("uses the Bulgarian scale when none is given", () => {
    for (const avg of everyAverage) expect(gradeEquivalents(avg)).toEqual(gradeEquivalents(avg, homeCountries.bulgaria.gradeScale));
  });

  it("describes UK chances by band", () => {
    expect(gradeEquivalents(5.5).uk).toContain("A*AA");
    expect(gradeEquivalents(4.5).uk).toContain("AAB");
    expect(gradeEquivalents(3.5).uk).toContain("BBC");
    expect(gradeEquivalents(3).uk).toContain("foundation year");
  });

  it("compares with a published minimum", () => {
    expect(meetsMinGrade(5, 5)).toBe(true);
    expect(meetsMinGrade(4.99, 5)).toBe(false);
    expect(meetsMinGrade(undefined, 5)).toBe(false);
    expect(meetsMinGrade(undefined, undefined)).toBe(true);
  });
});

it("applies the German formula to another scale", () => {
  const { gradeScale } = homeCountries.romania;
  expect([10, 7.5, 5, 1].map((avg) => toGermanGrade(avg, gradeScale))).toEqual([1, 2.5, 4, 4]);
});
