import { describe, expect, it } from "vitest";
import { getUniversity, programmes } from "@/lib/catalog";
import { elsewhereOnly, scholarships, scholarshipsAt } from "@/lib/scholarships";
import { activeCount, countryCounts, feeRange, findProgrammes, groupByUniversity, noFilters, readFilters, similarProgrammes, writeFilters, type FinderContext, type Filters } from "@/lib/finder";

const ctx: FinderContext = { today: "2026-12-23", euCitizen: true, shortlist: ["tue-computer-science"], t: (k) => (k === "Netherlands" ? "Нидерландия" : k) };
const find = (f: Partial<Filters>, c = ctx) => findProgrammes(programmes, { ...noFilters, ...f }, c);
const ids = (f: Partial<Filters>, c = ctx) => find(f, c).results.map((p) => p.id);

describe("finder", () => {
  it("returns everything without filters, sourced programmes first", () => {
    const { results, unconfirmed } = find({});
    expect(results).toHaveLength(programmes.length);
    expect(unconfirmed).toBe(0);
    const withRecord = results.filter((p) => p.record).length;
    expect(results.slice(0, withRecord).every((p) => p.record)).toBe(true);
  });

  it("matches every word, in any order, in either language, ignoring accents", () => {
    expect(ids({ q: "eindhoven computer" })).toContain("tue-computer-science");
    expect(ids({ q: "нидерландия computer" })).toContain("tue-computer-science");
    expect(ids({ q: "éindhoven" })).toContain("tue-computer-science");
    expect(ids({ q: "eindhoven medicine" })).toEqual([]);
  });

  it("combines several countries", () => {
    const countries = new Set(find({ countries: ["Italy", "Austria"] }).results.map((p) => getUniversity(p.universityId).country));
    expect([...countries].sort()).toEqual(["Austria", "Italy"]);
  });

  it("never passes an unconfirmed fee as within budget, and says how many it left out", () => {
    const { results, unconfirmed } = find({ maxFee: 3000 });
    expect(results.length).toBeGreaterThan(5);
    expect(results.every((p) => p.tuitionEurPerYear !== null && p.tuitionEurPerYear <= 3000)).toBe(true);
    expect(unconfirmed).toBe(programmes.filter((p) => p.tuitionEurPerYear === null).length);
    expect(ids({ maxFee: 3000, unknown: true })).toHaveLength(results.length + unconfirmed);
  });

  it("knows no fee for non-EU students", () => {
    expect(ids({ maxFee: 20000 }, { ...ctx, euCitizen: false })).toEqual([]);
  });

  it("filters on deadlines from today's date", () => {
    expect(ids({ deadline: "open" })).toContain("tue-computer-science");
    expect(ids({ deadline: "month" })).not.toContain("tue-computer-science");
    expect(ids({ deadline: "open" })).not.toContain("oxford-ppe");
    expect(ids({ deadline: "open" }, { ...ctx, today: "2028-01-01" })).toEqual([]);
  });

  it("treats an unconfirmed length as unknown", () => {
    expect(ids({ maxYears: 3 })).toContain("uva-psychology");
    expect(ids({ maxYears: 3 })).not.toContain("tudelft-aerospace");
    expect(ids({ maxYears: 3, unknown: true })).toContain("tudelft-aerospace");
  });

  it("sorts fees and deadlines with unknown values last", () => {
    for (const [sort, value] of [
      ["fee", (id: string) => programmes.find((p) => p.id === id)!.tuitionEurPerYear],
      ["deadline", (id: string) => programmes.find((p) => p.id === id)!.deadlines.filter((d) => d.kind === "application" && d.date >= "2026-12-23").map((d) => d.date).sort()[0] ?? null],
    ] as const) {
      const values: (number | string | null)[] = ids({ sort }).map((id) => value(id));
      const known = values.filter((v) => v !== null);
      expect(values.slice(0, known.length)).toEqual(known);
      expect(known).toEqual([...known].sort((a, b) => (a! < b! ? -1 : a! > b! ? 1 : 0)));
    }
  });

  it("puts the best fit first", () => {
    const fits = new Map(programmes.map((p) => [p.id, { fit: "needs_information" as const, score: null as number | null }]));
    const with2 = new Map<string, { fit: "strong_fit" | "possible_fit" | "needs_information"; score: number | null }>(fits);
    with2.set("wu-business-economics", { fit: "possible_fit", score: 90 }).set("uva-psychology", { fit: "strong_fit", score: 70 });
    expect(ids({ sort: "fit" }, { ...ctx, fits: with2 }).slice(0, 2)).toEqual(["uva-psychology", "wu-business-economics"]);
  });

  it("survives a round trip through the URL and ignores rubbish", () => {
    const f: Filters = { ...noFilters, view: "programmes", q: "art & design", countries: ["Italy", "United Kingdom"], field: "business", maxFee: 0, maxYears: 3, deadline: "open", unknown: true, sourced: true, sort: "fee" };
    expect(readFilters(new URLSearchParams(writeFilters(f)))).toEqual(f);
    expect(readFilters(new URLSearchParams("fee=-1&years=x&sort=evil&deadline=1&view=z&country="))).toEqual(noFilters);
    expect(writeFilters(noFilters)).toBe("");
    expect(activeCount(f)).toBe(8);
  });

  it("counts countries with their own filter ignored", () => {
    const counts = countryCounts(programmes, { ...noFilters, countries: ["Italy"], level: "bachelor" }, ctx);
    expect(counts.get("Netherlands")).toBe(ids({ countries: ["Netherlands"], level: "bachelor" }).length);
  });

  it("groups by university without losing programmes", () => {
    const groups = groupByUniversity(find({}).results);
    expect(groups.reduce((n, g) => n + g.programmes.length, 0)).toBe(programmes.length);
    expect(new Set(groups.map((g) => g.university.id)).size).toBe(groups.length);
  });

  it("gives a fee range only from confirmed fees", () => {
    expect(feeRange(programmes.filter((p) => !p.record))).toBeNull();
    expect(feeRange(programmes.filter((p) => p.universityId === "uva"))).toEqual([2771, 2771]);
  });

  it("suggests the same field elsewhere", () => {
    const to = programmes.find((p) => p.id === "tue-computer-science")!;
    const similar = similarProgrammes(programmes, to);
    expect(similar.length).toBeGreaterThan(0);
    expect(similar.every((p) => p.fieldId === to.fieldId && p.universityId !== to.universityId)).toBe(true);
  });

  it("names real universities and scholarships in the single-university list", () => {
    for (const id of elsewhereOnly) expect(scholarships.some((s) => s.id === id), id).toBe(true);
    for (const s of scholarships) if (s.universityId) expect(getUniversity(s.universityId).country, s.id).toBe(s.countries[0]);
  });

  it("shows a university only the scholarships that can be used there", () => {
    expect(scholarshipsAt("tue", "Netherlands", ["bachelor", "master"]).map((s) => s.id)).not.toContain("tu-delft-excellence");
    expect(scholarshipsAt("tu-delft", "Netherlands", ["master"]).map((s) => s.id)).toContain("tu-delft-excellence");
    expect(scholarships.some((s) => s.citizenship === "non-eu")).toBe(true);
    expect(scholarshipsAt("tu-delft", "Netherlands", ["bachelor", "master"]).every((s) => s.citizenship !== "non-eu")).toBe(true);
  });
});
