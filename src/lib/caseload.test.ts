import { describe, expect, it } from "vitest";
import { ALL_CLASSES, caseloadCsv, caseloadRow, classList, inClass, NO_CLASS, toCsv } from "@/lib/caseload";
import { demoStudents } from "@/lib/caseload-demo";
import { getProgramme } from "@/lib/catalog";

const t = (key: string, vars: Record<string, string | number> = {}) => key.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

describe("CSV", () => {
  it("quotes separators, quotes and line breaks", () => {
    expect(toCsv([["a,b", 'say "hi"', "x\ny", "x\ry", "a;b", null, 3]])).toBe('"a,b","say ""hi""","x\ny","x\ry","a;b",,3');
  });

  it("never lets a typed cell run as a formula", () => {
    for (const bad of ["=1+1", "+359", "-2+3", "@SUM(A1)", "\t=1", " =1", '=HYPERLINK("http://x","y")', "＝1"]) {
      const cell = toCsv([[bad]]).replace(/^"/, "");
      expect(cell.startsWith("'"), bad).toBe(true);
    }
    expect(toCsv([["Анна-Мария", -5, "12а"]])).toBe("Анна-Мария,-5,12а");
  });

  it("exports the caseload with Excel's separator for the language", () => {
    const student = { name: "=cmd()", classLabel: "12а", row: caseloadRow({}, null, "2026-12-01") };
    const bg = caseloadCsv([student], t, "bg").split("\r\n");
    expect(bg).toHaveLength(2);
    expect(bg[0].split(";")).toHaveLength(13);
    expect(bg[1].startsWith("'=cmd();12а;")).toBe(true);
    expect(caseloadCsv([student], t, "en").startsWith("Name,Class,")).toBe(true);
  });
});

describe("classes", () => {
  const students = ["12а", null, "8б", "11а", "12а", ""].map((classLabel) => ({ classLabel }));

  it("lists each class once, youngest first", () => expect(classList(students)).toEqual(["8б", "11а", "12а"]));

  it("filters by class and finds students without one", () => {
    const count = (filter: string) => students.filter((s) => inClass(s, filter)).length;
    expect([count(ALL_CLASSES), count("12а"), count(NO_CLASS), count("9а")]).toEqual([6, 2, 2, 0]);
  });
});

describe("example students", () => {
  const now = Date.parse("2026-12-01T12:00:00Z");

  it("only use programmes in the catalogue", () => {
    const ids = demoStudents("bg").flatMap((s) => [...(s.state.shortlist ?? []), ...(s.state.applications ?? []).map((a) => a.programmeId)]);
    expect(ids.filter((id) => !getProgramme(id))).toEqual([]);
  });

  it("stay the same for a fixed day", () => {
    const rows = demoStudents("bg", now).map((s) => caseloadRow(s.state, s.updatedAt, "2026-12-01"));
    expect(rows[0].daysInactive).toBe(1);
    expect(rows[3].reasons.map((r) => r.key)).toContain("Inactive for {n} days");
    expect(demoStudents("bg", now)).toEqual(demoStudents("bg", now));
  });
});
