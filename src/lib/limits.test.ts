import { describe, expect, it } from "vitest";
import * as L from "@/lib/limits";
import type { ProfileDetails } from "@/lib/types";

const { acceptNumberText, acceptText, dateFits, fits, languageLevelsOf, languageResult, numberLimits, testScoreLimit, textFits, toNumber, validLanguageScore } = L;

describe("number fields", () => {
  const typed = (text: string, limit: L.NumberLimit) => acceptNumberText(text, limit) !== null;
  it("refuse letters, a minus sign and numbers above the limit while typing", () => {
    for (const text of ["-1", "a", "5a", "7", "10", "5.555", "1e3", "5..2"]) expect(typed(text, numberLimits.grade), text).toBe(false);
    for (const text of ["", "5", "5.", "5,5", "5.55", "6"]) expect(typed(text, numberLimits.grade), text).toBe(true);
    expect(typed("200001", numberLimits.money)).toBe(false);
    expect(typed("12.5", numberLimits.money)).toBe(false);
  });
  it("read a decimal comma", () => expect(toNumber("5,50")).toBe(5.5));
  it("hold a value only between both ends", () => {
    expect([1.99, 2, 6, 6.01].map((n) => fits(n, numberLimits.grade))).toEqual([false, true, true, false]);
  });
});

describe("language certificates", () => {
  it.each([
    ["ielts", [1, 6.5, 9], [-1, 0.5, 6.3, 9.5, 10]],
    ["toefl", [4.5, 6, 7, 120], [-5, 0.5, 6.5, 121]],
    ["cambridge", [80, 185, 230], [79, 231, -80]],
    ["pte", [10, 90], [9, 91]],
    ["duolingo", [10, 125, 160], [5, 122, 165]],
    ["testdaf", [3, 5], [2, 6]],
    ["goethe", [1, 6], [0, 7]],
  ] as const)("%s keeps to its own scale", (test, good, bad) => {
    for (const n of good) expect(validLanguageScore(test, n), String(n)).toBe(true);
    for (const n of bad) expect(validLanguageScore(test, n), String(n)).toBe(false);
  });
  it("shows a level as a level", () => {
    expect(languageLevelsOf("goethe")?.length).toBe(6);
    expect(languageResult({ test: "goethe", score: 5 })).toBe("C1");
    expect(languageResult({ test: "ielts", score: 0 })).toBeNull();
  });
});

describe("exams", () => {
  it("knows Bulgarian exams in both languages", () => {
    for (const name of ["Матура по математика", "Кандидатстудентски изпит по биология", "Matura in Biology", "Entrance exam in History"]) expect(testScoreLimit(name).max, name).toBe(100);
  });
});

describe("text and dates", () => {
  it("keep digits out of names and letters out of phone numbers", () => {
    expect(acceptText("Ива7", "words")).toBe("Ива");
    expect(acceptText("Анна-Мария O'Нийл", "words")).toBe("Анна-Мария O'Нийл");
    expect(acceptText("+359 88a", "phone")).toBe("+359 88");
    expect(acceptText("+359 (88) 123-456", "phone")).toBe("+359 (88) 123-456");
    expect(textFits("12345", "mixed")).toBe(false);
  });
  it("keep to the allowed days", () => {
    expect(dateFits("2026-12-29", "2000-01-01", "2026-12-29")).toBe(true);
    expect(dateFits("2026-12-30", "2000-01-01", "2026-12-29")).toBe(false);
    expect(dateFits("0202-01-01", "2000-01-01", "2026-12-29")).toBe(false);
  });
});

describe("values saved before there were limits", () => {
  it("drops the impossible ones and keeps the rest", () => {
    const d = L.cleanDetails({
      averageGrade: 60,
      grades: [{ subject: "Mathematics", grade: 5.5 }, { subject: "Physics", grade: -3 }],
      languages: [{ id: "a", test: "ielts", score: -4, date: "2026-01-01" }, { id: "b", test: "ielts", score: 7, date: "2026-01-01" }],
      tests: [],
      activities: [],
    } as unknown as ProfileDetails);
    expect(d.averageGrade).toBeUndefined();
    expect(d.grades).toEqual([{ subject: "Mathematics", grade: 5.5 }]);
    expect(d.languages.map((l) => l.score)).toEqual([0, 7]);
  });
});
