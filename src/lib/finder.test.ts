import { formatYears } from "@/lib/format";
import bg from "@/i18n/bg";
import { subjects, subjectsOf } from "@/lib/subjects";
import { popularityOf } from "@/lib/popularity";
import { programmeName } from "@/lib/programme-name";
import { uniName } from "@/lib/university-name";
import articles from "../../scripts/lib/popularity-articles.json";
import { describe, expect, it } from "vitest";
import { countries, getUniversity, programmes, universities } from "@/lib/catalog";
import { elsewhereOnly, scholarships, scholarshipsAt } from "@/lib/scholarships";
import { activeCount, countryCounts, feeRange, findProgrammes, groupByUniversity, noFilters, readFilters, similarProgrammes, startOf, subjectCounts, writeFilters, type FinderContext, type Filters } from "@/lib/finder";

const ctx: FinderContext = { today: "2026-12-23", euCitizen: true, shortlist: ["tue-computer-science"], t: (k) => (k === "Netherlands" ? "Нидерландия" : k) };
const find = (f: Partial<Filters>, c = ctx) => findProgrammes(programmes, { ...noFilters, ...f }, c);
const unclearCount = () => programmes.filter((p) => startOf(p).season === null).length;
const ids = (f: Partial<Filters>, c = ctx) => find(f, c).results.map((p) => p.id);

describe("finder", () => {
  it("returns everything without filters, the most popular universities first", () => {
    const { results, unconfirmed } = find({});
    expect(results).toHaveLength(programmes.length);
    expect(unconfirmed).toBe(0);
    const order = results.map((p) => popularityOf(getUniversity(p.universityId)));
    expect(order).toEqual([...order].sort((a, b) => b - a));
    expect(results[0].universityId).toBe("sofia-university");
  });

  it("has looked for a Wikipedia article for every university", () => {
    expect(universities.filter((u) => !(u.id in articles)).map((u) => u.id)).toEqual([]);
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

  it("gives every programme a subject and every subject a programme", () => {
    expect(programmes.filter((p) => subjectsOf(p).length === 0).map((p) => p.id)).toEqual([]);
    const used = new Set(programmes.flatMap(subjectsOf));
    expect(subjects.filter((s) => !used.has(s.id)).map((s) => s.id)).toEqual([]);
    expect(new Set(subjects.map((s) => s.id)).size).toBe(subjects.length);
    expect(subjects.filter((s) => !(s.label in bg)).map((s) => s.label)).toEqual([]);
  });

  it("reads subjects from the official title, not the broad field name", () => {
    const of = (id: string) => subjectsOf(programmes.find((p) => p.id === id)!);
    expect(of("tus-cybersecurity")).toEqual(["cyber-security"]);
    expect(of("muv-dental-medicine")).toEqual(["dentistry"]);
    expect(of("trakia-veterinary-medicine")).toEqual(["veterinary-medicine"]);
    expect(of("hunimed-medicine")).toEqual(["medicine"]);
    expect(of("stuttgart-ai-data-science").sort()).toEqual(["artificial-intelligence", "data-science"]);
    expect(of("mcgill-mechanical-engineering")).toEqual(["mechanical-engineering"]);
  });

  it("filters by subject, counts them and finds them by name", () => {
    expect(ids({ subject: "dentistry" })).toContain("semmelweis-dentistry");
    expect(ids({ subject: "dentistry" })).not.toContain("semmelweis-medicine");
    expect(ids({ subject: "data-science", field: "mathematics" })).toContain("wageningen-data-science");
    const counts = subjectCounts(programmes, { ...noFilters, view: "programmes", subject: "law", countries: ["Bulgaria"] }, ctx);
    expect(counts.get("nursing")).toBe(ids({ subject: "nursing", countries: ["Bulgaria"] }).length);
    const inBulgarian = { ...ctx, t: (k: string) => (bg as Record<string, string>)[k] ?? k };
    expect(ids({ q: "киберсигурност естония" }, inBulgarian)).toEqual(["taltech-cyber-security"]);
  });

  it("filters by exact length", () => {
    const results = find({ years: 3.5 }).results;
    expect(results.length).toBeGreaterThan(5);
    expect(results.every((p) => p.record?.durationYears === 3.5)).toBe(true);
    expect([formatYears(3.5, "bg"), formatYears(3.5, "en"), formatYears(4, "bg")]).toEqual(["3,5", "3.5", "4"]);
    expect(find({ years: 3 }).unconfirmed).toBe(programmes.filter((p) => p.record?.durationYears === null).length);
  });

  it("understands every way a start is written, and never guesses the month", () => {
    const unclear = new Set(programmes.filter((p) => startOf(p).season === null).map((p) => p.intake));
    expect([...unclear].sort()).toEqual(["2027 entry", "2027/28 academic year", "Academic year 2026/2027 (latest published rules)"]);
    const all = programmes.length;
    const { results, unconfirmed } = find({ start: "sep" });
    expect(results.every((p) => p.intake.includes("September"))).toBe(true);
    expect(results.length + unconfirmed).toBeLessThan(all);
    expect(ids({ start: "sep" })).not.toContain("eth-mathematics");
    expect(ids({ start: "sep", unknown: true })).toContain("eth-mathematics");
    expect(ids({ start: "autumn" })).toContain("eth-mathematics");
    expect(ids({ start: "spring" }).sort()).toEqual(expect.arrayContaining(["auckland-commerce", "melbourne-commerce"]));
    expect(ids({ start: "aug" })).toContain("aarhus-business");
    expect(ids({ start: "sep" })).toContain("aarhus-business");
    expect(find({ start: "spring" }).results.length + find({ start: "autumn" }).results.length + unclearCount()).toBe(all);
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
    const f: Filters = { ...noFilters, view: "programmes", q: "art & design", countries: ["Italy", "United Kingdom"], field: "business", subject: "marketing", maxFee: 0, maxYears: 3, start: "sep", deadline: "open", unknown: true, sourced: true, sort: "fee" };
    expect(readFilters(new URLSearchParams(writeFilters(f)))).toEqual(f);
    expect(readFilters(new URLSearchParams("fee=-1&years=x&length=3.7&start=may&subject=alchemy&sort=evil&deadline=1&view=z&country="))).toEqual(noFilters);
    expect(writeFilters(noFilters)).toBe("");
    expect(activeCount(f)).toBe(10);
    const exact = { ...noFilters, years: 3.5 };
    expect(readFilters(new URLSearchParams(writeFilters(exact)))).toEqual(exact);
  });

  it("counts countries with their own filter ignored", () => {
    const counts = countryCounts(programmes, { ...noFilters, view: "programmes", countries: ["Italy"], level: "bachelor" }, ctx);
    expect(counts.get("Netherlands")).toBe(ids({ countries: ["Netherlands"], level: "bachelor" }).length);
  });

  it("shows next to each country and subject exactly what choosing it gives, in both views", () => {
    for (const view of ["programmes", "universities"] as const)
      for (const base of [{}, { level: "master" }, { maxFee: 3000 }, { q: "sofia" }]) {
        const f: Filters = { ...noFilters, ...base, view };
        const size = (change: Partial<Filters>) => {
          const { results } = find({ ...f, ...change });
          return view === "universities" ? groupByUniversity(results).length : results.length;
        };
        const byCountry = countryCounts(programmes, f, ctx);
        const bySubject = subjectCounts(programmes, f, ctx);
        for (const c of countries) expect(byCountry.get(c) ?? 0, `${view} ${c}`).toBe(size({ countries: [c] }));
        for (const s of subjects) expect(bySubject.get(s.id) ?? 0, `${view} ${s.id}`).toBe(size({ subject: s.id }));
      }
  });

  it("says how many universities the unconfirmed facts leave out", () => {
    const some = find({ maxFee: 3000 });
    const all = find({ maxFee: 3000, unknown: true });
    expect(groupByUniversity(some.results).length + some.unconfirmedUniversities).toBe(groupByUniversity(all.results).length);
  });

  it("sorts by the name on the page: universities in one view, programmes in the other", () => {
    const inBulgarian = { ...ctx, t: (k: string) => (bg as Record<string, string>)[k] ?? k };
    const names = groupByUniversity(find({ sort: "name" }, inBulgarian).results).map((g) => uniName(g.university.name, inBulgarian.t));
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    const list = find({ sort: "name", view: "programmes" }, inBulgarian).results.map((p) => programmeName(p, inBulgarian.t));
    expect(list).toEqual([...list].sort((a, b) => a.localeCompare(b)));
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
    expect(similar.every((p) => subjectsOf(p).includes("computer-science"))).toBe(true);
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
