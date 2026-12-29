import { describe, expect, it } from "vitest";
import data from "@/data/exam-dates.json";
import guide from "@/data/guides/entrance-exam-dates";
import bg from "@/i18n/bg";
import { programmes, universities } from "@/lib/catalog";
import { examMonths, examTimetables, pendingTimetables, signUpDeadlines } from "@/lib/exam-dates";
import { confirmedDates } from "@/lib/deadlines";
import { scoreFormulas } from "@/lib/scores";
import { checkExamDates, pageHasDay } from "../../scripts/lib/exam-dates.mjs";

const day = /^2027-(0[1-9]|1[0-2])-\d{2}$/;
const real = (iso: string) => day.test(iso) && new Date(`${iso}T00:00:00Z`).toISOString().startsWith(iso);

describe("entrance exam dates", () => {
  it("are real days in 2027, in order, and sign-up closes before the last exam", () => {
    for (const u of examTimetables) {
      const all = u.exams.flatMap((e) => e.dates);
      for (const e of u.exams) expect(e.dates.map((d) => d.date), `${u.universityId} ${e.name}`).toEqual([...e.dates.map((d) => d.date)].sort());
      for (const d of all) {
        expect(real(d.date) && (!d.to || real(d.to)), `${u.universityId} ${d.date}`).toBe(true);
        if (d.to) expect(d.to > d.date && d.to.slice(0, 7) === d.date.slice(0, 7), `${u.universityId} ${d.date}`).toBe(true);
      }
      for (const s of u.signUps) {
        expect(real(s.by) && (!s.from || s.from < s.by), `${u.universityId} ${s.id}`).toBe(true);
        expect(all.some((d) => d.date > s.by), `${u.universityId} ${s.id}`).toBe(true);
      }
    }
  });

  it("covers every Bulgarian university in the catalogue that holds such exams, once", () => {
    const ids = [...examTimetables, ...pendingTimetables].map((u) => u.universityId);
    expect(new Set(ids).size).toBe(ids.length);
    // AUBG and VUZF don't publish an entrance exam timetable.
    expect([...ids, "aubg", "uif"].sort()).toEqual(universities.filter((u) => u.country === "Bulgaria").map((u) => u.id).sort());
  });

  it("agrees with the exam dates in the programme records", () => {
    const checked: string[] = [];
    for (const p of programmes) {
      const u = examTimetables.find((x) => x.universityId === p.universityId);
      if (!u || u.exams.length === 0) continue;
      const all = u.exams.flatMap((e) => e.dates);
      for (const d of confirmedDates(p).filter((x) => x.kind === "selection")) {
        checked.push(d.id);
        expect(all.some((x) => x.date <= d.date && (x.to ?? x.date) >= d.date), `${p.id}: ${d.label} ${d.date}`).toBe(true);
      }
      for (const d of confirmedDates(p).filter((x) => x.kind === "test_booking" && u.signUps.length > 0)) expect(u.signUps.map((s) => s.by), `${p.id}: ${d.label}`).toContain(d.date);
    }
    expect(checked.length).toBeGreaterThan(30);
  });

  it("has every text in Bulgarian and keeps Bulgarian out of the English ones", () => {
    const texts = [
      ...examTimetables.flatMap((u) => [u.signUpRule, u.note, ...u.signUps.map((s) => s.label), ...u.exams.flatMap((e) => [e.name, ...e.dates.map((d) => d.place)])]),
      ...pendingTimetables.map((u) => u.last),
    ].filter((x): x is string => Boolean(x));
    expect(texts.filter((x) => !bg[x])).toEqual([]);
    expect(texts.filter((x) => /\p{Script=Cyrillic}/u.test(x))).toEqual([]);
    expect(JSON.stringify(guide.en)).not.toMatch(/\p{Script=Cyrillic}/u);
  });

  it("lists each exam month once and gives every sign-up a reminder", () => {
    const months = examMonths().map((m) => m.month);
    expect(months).toEqual([...new Set(months)].sort());
    const july = examMonths().find((m) => m.month === "2027-07")!;
    expect(july.universities.find((u) => u.universityId === "mu-sofia")!.dates).toEqual([{ date: "2027-07-06", to: "2027-07-10" }]);
    for (const u of examTimetables) expect(signUpDeadlines(`exams-${u.universityId}`)).toHaveLength(u.signUps.length);
  });

  it("medicine needs the university's own exam everywhere, as the guide says", () => {
    const medicine = scoreFormulas.filter((f) => f.specialties.includes("Медицина"));
    expect(medicine.length).toBeGreaterThan(5);
    for (const f of medicine) expect(f.options.every((o) => o.terms.some((x) => x.anyOf.every((i) => i.kind === "entrance_exam"))), f.id).toBe(true);
  });
});

describe("source check of exam dates", () => {
  it("finds a day however the timetable writes it, and not a similar one", () => {
    for (const text of ["20.02.; 17.04.; 29.05.2027 г.", "20 февруари 2027 г.", "18, 19 и 20 февруари", "2 0 .02.2027"]) expect(pageHasDay(text, "2027-02-20"), text).toBe(true);
    for (const text of ["2.02.2027", "20.03.2027", "120.02.", "20 март и 2 февруари"]) expect(pageHasDay(text, "2027-02-20"), text).toBe(false);
  });
  it("moves the check date only when every day is still there", () => {
    const copy = structuredClone(data);
    const u = copy.announced.find((x) => x.universityId === "bfu")!;
    const text = u.exams[0].dates.map((d) => d.date).join(" ");
    expect(checkExamDates({ announced: [u] }, new Map([[u.url, { text }]]), "2027-02-01")).toEqual([]);
    expect(u.checkedAt).toBe("2027-02-01");
    expect(checkExamDates({ announced: [u] }, new Map([[u.url, { text: text.slice(11) }]]), "2027-03-01")).toHaveLength(1);
    expect(u.checkedAt).toBe("2027-02-01");
  });
});
