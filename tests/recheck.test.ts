import { describe, expect, it } from "vitest";
import { decode, holds, htmlToText } from "../scripts/lib/pages.mjs";
import { applyAnswer, compareQuotes, factsOf, markChanges, numbersIn, quoteHasDate, withdraw } from "../scripts/lib/recheck.mjs";
import { answersFromWork, recheck } from "../scripts/recheck-sources.mjs";
import { checkRecord } from "@/lib/record-quality";
import { date, evidence, fee, record, requirement } from "./fixtures";

const url = "https://uni.example/page";
const today = "2027-01-04";
const page = (text: string) => ({ text: `${text}\n${"More about studying here. ".repeat(20)}` });
const proof = (excerpt: string) => evidence({ url, excerpt, checkedAt: "2026-12-25" });
const answer = (over = {}) => ({ id: "q1", verdict: "changed", quote: "", amount: null, currency: null, period: null, academicYear: null, date: null, summaryEn: null, summaryBg: null, ...over });
const state = { lastRun: null, pages: {}, misses: {}, withdrawn: [] as string[] };

describe("reading official pages", () => {
  it("ignores layout, line-break hyphens, entities and quote marks", () => {
    const read = htmlToText("<style>x</style><td>Fee</td><td>&bdquo;1&nbsp;100&ldquo; &euro;</td><p>a new exami-<br>nation</p>");
    expect(holds(read, "Fee | „1 100“ €")).toBe(true);
    expect(holds(read, "a new examination")).toBe(true);
    expect(holds(read, "Fee 1 200 €")).toBe(false);
    expect(holds(read, " ")).toBe(false);
    expect(decode("&#8364;&#x41;&unknown;")).toBe("€A&unknown;");
  });

  it("understands numbers and dates however they are written", () => {
    for (const text of ["€1.250,50", "1,250.50", "1 250.50"]) expect(numbersIn(text).has(1250.5)).toBe(true);
    expect(numbersIn("fee 2.694 euro").has(2694)).toBe(true);
    for (const text of ["15 March 2027", "15. März 2027", "15 март 2027 г.", "15.03.2027", "2027-03-15"]) expect(quoteHasDate(text, "2027-03-15"), text).toBe(true);
    for (const text of ["15 March", "15 May 2027", "5 March 2027", "15 March 2026"]) expect(quoteHasDate(text, "2027-03-15"), text).toBe(false);
  });
});

describe("the source check", () => {
  it("dates a change only when a fact changed, not when it was only checked again", () => {
    const entries = [{}, {}, { changedAt: "2026-11-05" }].map((over) => record({ checkedAt: "2026-12-01", fees: [fee()], ...over }));
    const before = entries.map((e) => ({ facts: factsOf(e), checkedAt: e.checkedAt }));
    for (const e of entries) e.checkedAt = "2027-01-01";
    entries[0].fees[0].amount = 999;
    entries[1].fees[0].evidence[0].excerpt = "The same fee in other words";
    markChanges(entries, before, "2027-01-01");
    expect(entries.map((e) => e.changedAt)).toEqual(["2027-01-01", "2026-12-01", "2026-11-05"]);
  });

  const tuition = (over = {}) => fee({ amount: 2600, currency: "EUR", period: "year", academicYear: "2026/27", status: "sourced", note: "2026/27 fee.", evidence: [proof("Tuition is €2,600 per year")], ...over });
  const run = (r: ReturnType<typeof record>, text: string, reply?: object, from: typeof state = state, on = today) => {
    const client = reply && { beta: { messages: { stream: () => ({ finalMessage: async () => ({ stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 }, content: [{ type: "text", text: JSON.stringify({ answers: [reply] }) }] }) }) } } };
    // The other quotes stay on the page, so one missing quote isn't mistaken for a broken reader.
    const others = Array.from({ length: 5 }, (_, i) => requirement({ id: `other-${i}`, evidence: [proof("More about studying here.")] }));
    r.requirements = [...r.requirements, ...others];
    return recheck({ records: [r], state: from, pages: new Map([[url, page(text)]]), client: client ?? null, today: on });
  };
  const only = (over: object) => record({ requirements: [], fees: [], dates: [], checkedAt: "2026-12-25", ...over });

  it("only moves the check date when the quote is still there", async () => {
    const r = only({ fees: [tuition()] });
    const { report } = await run(r, "Tuition is € 2,600 per year.");
    expect(report).toMatchObject({ lost: 0, changed: [] });
    expect(r.fees[0]).toMatchObject({ amount: 2600, note: "2026/27 fee.", evidence: [{ checkedAt: today }] });
    expect(r.checkedAt).toBe(today);
  });

  it("takes over a new fee that its own quote states", async () => {
    const r = only({ fees: [tuition()] });
    const { report } = await run(r, "Tuition 2027/28: €2,694 per year", answer({ quote: "Tuition 2027/28: €2,694 per year", amount: 2694, currency: "EUR", period: "year", academicYear: "2027/28" }));
    expect(report.changed).toHaveLength(1);
    expect(r.fees[0]).toMatchObject({ amount: 2694, academicYear: "2027/28", evidence: [{ checkedAt: today, excerpt: "Tuition 2027/28: €2,694 per year" }] });
    expect(r.fees[0].note).toBeUndefined();
  });

  it("takes answers from a file under the same rules, and leaves a page without answers for later", async () => {
    const text = "Tuition 2027/28: €2,694 per year";
    const fact = { kind: "fee" };
    const questions = [{ id: "q1", ask: fact }];
    const good = answer({ quote: text, amount: 2694, currency: "EUR", period: "year", academicYear: "2027/28" });
    expect(answersFromWork([{ url, facts: [{ fact, answer: good }] }]).answer(url, questions).get("q1")).toEqual(good);
    expect(() => answersFromWork([{ url, facts: [{ fact, answer: null }] }]).answer(url, questions)).toThrow("not answered yet");
    const r = only({ fees: [tuition()] });
    const others = Array.from({ length: 5 }, (_, i) => requirement({ id: `other-${i}`, evidence: [proof("More about studying here.")] }));
    r.requirements = others;
    const { report } = await recheck({ records: [r], state, pages: new Map([[url, page(text)]]), client: answersFromWork([]), today });
    expect(report.failed).toEqual([[url, "not answered yet"]]);
    expect(r.fees[0].amount).toBe(2600);
  });

  it("refuses answers the page doesn't support", async () => {
    const bad = [
      { quote: "Tuition is €2,700 per year", amount: 2700, currency: "EUR", period: "year" }, // not on the page
      { quote: "Tuition is now €2,694 per year", amount: 2700, currency: "EUR", period: "year" }, // other amount
      { quote: "Tuition is now €2,694 per year", amount: 2694, currency: "EUR", period: "semester" }, // other period
      { quote: "Non-EU students pay €19,000", amount: 19000, currency: "EUR", period: "year" }, // implausible jump
      { verdict: "not_stated" },
    ];
    for (const reply of bad) {
      const r = only({ fees: [tuition()] });
      const { report, state: next } = await run(r, "Tuition is now €2,694 per year. Non-EU students pay €19,000.", answer(reply));
      expect(report.changed).toEqual([]);
      expect(r.fees[0]).toMatchObject({ amount: 2600, evidence: [{ checkedAt: "2026-12-25" }] });
      expect(Object.values(next.misses)).toEqual([today]);
    }
  });

  it("stops showing a value only after a second run without support", async () => {
    const r = only({ fees: [tuition()] });
    const first = await run(r, "Fees will follow.", answer({ verdict: "not_stated" }));
    expect(r.fees[0].amount).toBe(2600);
    const again = await run(r, "Fees will follow.", answer({ verdict: "not_stated" }), first.state, "2027-01-11");
    expect(again.report.withdrawn).toHaveLength(1);
    expect(r.fees[0]).toMatchObject({ amount: null, status: "unverified" });
    expect(checkRecord(r).filter((i) => i.severity === "error" && i.field.startsWith("fees"))).toEqual([]);
  });

  it("fills in a date once the university publishes it, for this intake only", async () => {
    const waiting = () => only({ dates: [date({ id: "close", date: null, status: "unverified", evidence: [proof("Dates will be announced")] })] });
    const text = "Dates will be announced soon. Apply by 1 March 2027. Last year: 1 March 2026.";
    const r = waiting();
    await run(r, text, answer({ quote: "Apply by 1 March 2027", date: "2027-03-01" }));
    expect(r.dates[0]).toMatchObject({ date: "2027-03-01", status: "confirmed" });
    const old = waiting();
    await run(old, text, answer({ quote: "Last year: 1 March 2026", date: "2026-03-01" }));
    expect(old.dates[0].date).toBeNull();
  });

  it("rewords a requirement in both languages without inventing numbers", () => {
    const item = requirement({ summary: "You need IELTS 6.0.", value: { languageTests: [{ test: "ielts", min: 6 }], subjects: ["English"] }, evidence: [proof("IELTS 6.0")] });
    const target = { record: record(), section: "requirements", item, evidence: item.evidence[0] };
    const translations: Record<string, string> = {};
    const to = (summaryEn: string, summaryBg: string) => applyAnswer(target, answer({ quote: "IELTS 6.5 overall", summaryEn, summaryBg }), page("IELTS 6.5 overall"), url, today, translations);
    expect(to("You need IELTS 7.", "Трябва ти IELTS 7.").done).toBe(false);
    expect(to("You need IELTS 6.5.", "You need IELTS 6.5.").done).toBe(false);
    expect(to("You need IELTS 6.5.", "Трябва ти IELTS 6,5.").done).toBe(true);
    expect(translations).toEqual({ "You need IELTS 6.5.": "Трябва ти IELTS 6,5." });
    expect(item.value).toBeUndefined();
  });

  it("changes nothing without the AI step, or when most quotes vanish at once", async () => {
    const r = only({ fees: [tuition()] });
    expect((await run(r, "New layout")).report.waiting).toHaveLength(1);
    expect(r.fees[0].amount).toBe(2600);
    const broken = only({ fees: [tuition()], dates: [date({ date: "2027-03-01", evidence: [proof("1 March 2027")] })] });
    const result = await recheck({ records: [broken], state, pages: new Map([[url, page("Please accept cookies")]]), client: null, today });
    expect(result.report.stopped).toBe(true);
    expect(result.state).toBe(state);
  });

  it("leaves everything alone when a page can't be opened or read", () => {
    const r = only({ fees: [tuition()] });
    for (const p of [{ error: "403" }, { text: "Loading" }]) expect(compareQuotes([r], new Map([[url, p]]), today)).toMatchObject({ same: 0, lost: [] });
    expect(r.fees[0].evidence[0].checkedAt).toBe("2026-12-25");
  });

  it("brings back only the requirements it withdrew itself", async () => {
    const quote = "Send a portfolio with ten works";
    const r = only({ requirements: [requirement({ id: "portfolio", evidence: [proof(quote)] }), requirement({ id: "unclear", status: "unverified", evidence: [proof("More about studying here.")] })] });
    const gone = answer({ verdict: "not_stated" });
    const first = await run(r, "New page", gone);
    const second = await run(r, "New page", gone, first.state, "2027-01-11");
    expect(second.state.withdrawn).toEqual([`${r.programmeId}|portfolio`]);
    expect(r.requirements[0].status).toBe("unverified");
    const third = await run(r, quote, undefined, second.state, "2027-01-18");
    expect(r.requirements.slice(0, 2).map((q) => q.status)).toEqual(["sourced", "unverified"]);
    expect(third.state.withdrawn).toEqual([]);
  });

  it("keeps a value that another official page still supports", () => {
    const item = tuition({ evidence: [proof("EU students pay the statutory fee"), evidence({ url: "https://uni.example/fees", excerpt: "€2,600" })] });
    withdraw({ section: "fees", item, evidence: item.evidence[0] });
    expect(item).toMatchObject({ amount: 2600, evidence: [{ excerpt: "€2,600" }] });
  });
});
