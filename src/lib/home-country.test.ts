import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { homeCountries, homeCountry, type HomeCountry } from "@/lib/home-country";

const all: HomeCountry[] = Object.values(homeCountries);

describe("home countries", () => {
  it("serves Bulgaria only", () => {
    expect(homeCountry.id).toBe("bulgaria");
    expect(all.filter((c) => c.status === "active")).toEqual([homeCountry]);
  });

  it("keeps planned countries out of the app", () => {
    const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !f.includes(".test.") && !f.endsWith("home-country.ts"));
    expect(files.filter((f) => /\bhomeCountries\b/.test(readFileSync(`src/${f}`, "utf8")))).toEqual([]);
  });

  it.each(all)("has a usable scale and exam month for $name", ({ gradeScale: { min, pass, max }, finalExam, nationality, nationalityPrefix }) => {
    expect(min < pass && pass < max).toBe(true);
    expect(finalExam.month >= 1 && finalExam.month <= 12).toBe(true);
    expect(nationality.toLowerCase().startsWith(nationalityPrefix)).toBe(true);
  });

  it("uses the same consent age as the database", () => {
    const sql = readFileSync("supabase/migrations/20261031120000_initial.sql", "utf8");
    expect(sql).toContain(`interval '${homeCountry.digitalConsentAge} years'`);
  });
});
