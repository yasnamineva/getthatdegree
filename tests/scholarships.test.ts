import { describe, expect, it } from "vitest";
import data from "@/data/scholarships.json";
import bg from "@/i18n/bg";
import { deadlineOf, scholarshipIsForSearch, scholarships, scholarshipsAt, scholarshipsWithPage, ukDiscounts, type Scholarship } from "@/lib/scholarships";
import { programmes } from "@/lib/catalog";
import { getGuide, programmesAsking } from "@/lib/guides";
import { completeState } from "@/lib/student-state";
import { scholarshipDeadlines } from "@/lib/deadlines";
import { claimedNumbers, numbersIn, quoteHasDate, rollOver, scholarshipRecords } from "../scripts/lib/recheck.mjs";

const today = "2026-12-26";
const get = (id: string) => scholarships.find((s) => s.id === id)!;

describe("scholarship facts", () => {
  it("each carry an official page and a short exact quote", () => {
    expect(new Set(scholarships.map((s) => s.id)).size).toBe(scholarships.length);
    for (const s of scholarshipsWithPage) {
      expect(s.requirements.length, s.id).toBeGreaterThan(0);
      for (const x of [...s.requirements, ...s.awards, ...s.dates]) {
        expect(x.evidence.length, `${s.id}/${x.id}`).toBeGreaterThan(0);
        for (const e of x.evidence) {
          expect(e.url).toMatch(/^https:\/\//);
          expect(e.excerpt.length).toBeLessThanOrEqual(300);
        }
      }
    }
  });

  it("never state a number their quote doesn't have, in either language", () => {
    for (const s of scholarships)
      for (const r of s.requirements) {
        if (r.status !== "sourced") continue;
        const quoted = new Set(r.evidence.flatMap((e) => [...numbersIn(e.excerpt)]));
        for (const text of [r.summary, bg[r.summary]]) for (const n of claimedNumbers(text)) expect(quoted.has(n), `${s.id}/${r.id}: ${n}`).toBe(true);
      }
  });

  it("have amounts and dates that their quote carries", () => {
    for (const s of scholarships) {
      for (const a of s.awards) if (a.amount !== null) expect(a.evidence.some((e) => numbersIn(e.excerpt).has(a.amount!)), `${s.id}/${a.id}`).toBe(true);
      for (const d of s.dates) if (d.date) expect(d.evidence.some((e) => quoteHasDate(e.excerpt, d.date!)), `${s.id}/${d.id}`).toBe(true);
    }
  });
});

describe("which scholarships go where", () => {
  it("offers search engines only those with conditions and an amount or a deadline", () => {
    expect(scholarships.filter(scholarshipIsForSearch).length).toBeGreaterThanOrEqual(30);
    for (const id of ["daad-graduate", "holland-scholarship", "luiss-eu"]) expect(scholarshipIsForSearch(get(id)), id).toBe(false);
  });

  it("keeps awards of one university away from the others", () => {
    expect(scholarshipsAt("eth", "Switzerland", ["master"]).map((s) => s.id)).toContain("eth-esop");
    expect(scholarshipsAt("epfl", "Switzerland", ["master"]).map((s) => s.id)).not.toContain("eth-esop");
  });

  it("compares only UK discounts that a Bulgarian gets without a contest, each with a stated saving", () => {
    expect(ukDiscounts.length).toBeGreaterThanOrEqual(12);
    for (const s of ukDiscounts) expect([s.countries, s.citizenship, s.awards.length > 0, scholarshipIsForSearch(s)], s.id).toEqual([["United Kingdom"], "eu", true, true]);
  });

  it("offers a university's own discount only on that university's pages", () => {
    const at = (id: string) => scholarshipsAt(id, "United Kingdom", ["bachelor"]).filter((s) => s.basis === "automatic").map((s) => s.id);
    expect(at("glasgow")).toEqual(["glasgow-eu"]);
    expect(at("york")).toEqual([]);
  });

  it("puts a saved scholarship's published date in the calendar, and never an old one", () => {
    expect(scholarshipDeadlines(["mon-exchange"])).toMatchObject([{ date: "2027-01-15", href: "/scholarships/mon-exchange" }]);
    expect(scholarshipDeadlines(["evrika", "unknown"])).toEqual([]);
    expect(completeState({ savedCareers: ["x"] })).toMatchObject({ savedScholarships: [], scholarshipDocuments: {} });
  });
});

it("a guide never lists a programme that says it doesn't read such letters", () => {
  const ids = programmesAsking(getGuide("motivation-letter")!, programmes).map((n) => n.programme.id);
  expect(ids.length).toBeGreaterThan(20);
  expect(ids).not.toContain("aalborg-business");
});

describe("a new round every year", () => {
  const copy = () => structuredClone(data) as unknown as Scholarship[];

  it("waits for the next date once the last one has passed", () => {
    const list = copy();
    rollOver(list, "2027-01-16");
    const s = list.find((x) => x.id === "mon-exchange")!;
    expect(s.round).toBe("2028/29");
    expect(s.dates[0]).toMatchObject({ date: null, last: "2027-01-15", status: "unverified" });
    expect(deadlineOf(s, "2027-01-16")).toEqual({ kind: "waiting", last: "2027-01-15" });
  });

  it("changes nothing before that day, and gives the check the same arrays", () => {
    const list = copy();
    rollOver(list, today);
    expect(list).toEqual(copy());
    const view = scholarshipRecords(list).find((r: { programmeId: string }) => r.programmeId === "scholarship:evrika")!;
    expect(view.dates).toBe(list.find((x) => x.id === "evrika")!.dates);
  });
});
