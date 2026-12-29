import { describe, expect, it } from "vitest";
import { calendarEntry } from "@/lib/calendar";
import { programmes } from "@/lib/catalog";
import { confirmedDates, toIcs } from "@/lib/deadlines";
import { matura } from "@/lib/matura";
import { myDates } from "@/lib/my-dates";
import { emptyState, type StudentState } from "@/lib/student-state";
import type { T } from "@/i18n/translate";

const t: T = (key, vars) => (vars ? key.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k])) : key);
const today = "2026-12-29";
const state = (more: Partial<StudentState>, details: Partial<StudentState["details"]> = {}): StudentState => ({ ...emptyState, ...more, details: { ...emptyState.details, ...details } });
const exams = [
  { id: "a", test: "IELTS", status: "booked" as const, date: "2027-02-20" },
  { id: "b", test: "SAT", status: "taken" as const, date: "2026-10-01" },
  { id: "c", test: "Matura in Biology", status: "planned" as const },
];

describe("my dates", () => {
  it("is empty for a new visitor", () => expect(myDates(emptyState, today, t)).toEqual([]));

  it("takes only coming exams that have a date", () => expect(myDates(state({}, { tests: exams }), today, t).map((d) => d.label)).toEqual(["IELTS"]));

  it("shows the maturas to a student in grade 12 only", () => {
    expect(myDates(state({}, { grade: 12 }), today, t).map((d) => d.date)).toContain(matura.bulgarian);
    expect(myDates(state({}, { grade: 11 }), today, t)).toEqual([]);
  });

  it("lists each matura once however many applications there are, next to programme dates, in order", () => {
    const picked = programmes.filter((p) => p.level === "bachelor" && confirmedDates(p).some((d) => d.date > today)).slice(0, 3);
    const applications = picked.map((p) => ({ programmeId: p.id, status: "planning", documents: {} })) as unknown as StudentState["applications"];
    const dates = myDates(state({ applications }, { grade: 12 }), today, t);
    expect(dates.filter((d) => d.date === matura.bulgarian && d.programme.name === "At your school")).toHaveLength(1);
    for (const p of picked) expect(dates.some((d) => d.programme.id === p.id && d.kind !== "task")).toBe(true);
    expect(dates.map((d) => d.date)).toEqual(dates.map((d) => d.date).toSorted());
  });

  it("exports the student's own exam without calling it official, with two reminders", () => {
    const [exam] = myDates(state({}, { tests: exams }), today, t);
    const ics = toIcs([exam], today, t);
    expect(ics).toContain("SUMMARY:IELTS\r\n");
    expect(ics).not.toContain("Official");
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(2);
    expect(calendarEntry(exam, t, "en").file).toBeUndefined();
  });
});
