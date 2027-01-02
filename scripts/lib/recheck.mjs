// The rules of the source check. Nothing here touches the network, so tests can
// cover every decision. The AI only suggests; a suggestion counts when its exact
// quote is on the official page and the quote itself carries the new value.

import { holds } from "./pages.mjs";

export const DAY = 86_400_000;
/** A value stays for one more run after its quote disappears: pages have bad days. */
export const GRACE_DAYS = 6;
/** More missing quotes than this means our reading broke, not the universities' pages. */
export const MAX_LOST_SHARE = 0.25;

const periods = ["year", "semester", "total", "once"];
const sections = ["requirements", "fees", "dates"];
const locales = ["en", "bg", "de", "fr", "it", "es", "nl", "sv", "da", "fi", "cs"];
const months = Array.from({ length: 12 }, (_, m) => {
  const names = locales.flatMap((l) => ["long", "short"].map((month) => new Intl.DateTimeFormat(l, { month, day: "numeric", timeZone: "UTC" }).formatToParts(new Date(Date.UTC(2027, m, 1))).find((p) => p.type === "month").value));
  return [...new Set(names.map((n) => n.toLowerCase().replace(/\.$/, "")))].filter((n) => /\p{L}{3}/u.test(n));
});

/** Every number in a text, however it is written: 1,250.50 / 1.250,50 / 1 250. */
export function numbersIn(text) {
  const found = new Set();
  for (const [token] of text.matchAll(/\d[\d.,'’ \u00a0\u202f]*/g)) {
    for (const part of [token, ...token.split(/[ \u00a0\u202f]+/)]) {
      const digits = part.replace(/['’ \u00a0\u202f]/g, "").replace(/[.,]+$/, "");
      if (!digits) continue;
      found.add(Number(digits.replace(/[.,](?=\d{3}(\D|$))/g, "").replace(",", ".")));
      found.add(Number(digits.replace(",", ".")));
    }
  }
  found.delete(NaN);
  return found;
}

/** The numbers a sentence of ours claims: "25 000", "25,000" and "25.000" are one number, not two. */
export const claimedNumbers = (text) => numbersIn(text.replace(/(\d)[.,'’ \u00a0\u202f](?=\d{3}(\D|$))/g, "$1"));

export function quoteHasDate(quote, iso) {
  const [year, month, day] = iso.split("-").map(Number);
  const text = quote.toLowerCase();
  if (!text.includes(String(year))) return false;
  if (new RegExp(`(^|\\D)0?${day}\\s*[./-]\\s*0?${month}\\s*[./-]\\s*${year}`).test(text) || text.includes(iso)) return true;
  const named = months[month - 1].some((n) => new RegExp(`(^|[^\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u").test(text));
  return named && new RegExp(`(^|\\D)0?${day}(\\D|$)`).test(text);
}

const yearIn = (quote, year) => {
  const [a, b] = year.split("/");
  return new RegExp(`${a}\\s*[/–-]\\s*(20)?${b}(\\D|$)`).test(quote);
};

const isIso = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v);

/** Does this quote carry the item's value, or only something around it? */
function carries(section, item, quote) {
  if (section === "fees") return item.amount !== null && numbersIn(quote).has(item.amount);
  if (section === "dates") return item.date !== null && numbersIn(quote).has(Number(item.date.slice(8)));
  const needed = [...claimedNumbers(item.summary)];
  return needed.length > 0 && needed.every((n) => numbersIn(quote).has(n));
}

export function* items(records) {
  for (const record of records) for (const section of sections) for (const item of record[section]) yield { record, section, item, key: `${record.programmeId}|${section}|${item.id}` };
}

const past = ({ section, item }, today) => section === "dates" && item.date !== null && item.date < today;
const open = ({ section, item }) => section !== "requirements" && item.status === "unverified" && !item.conflict && item.evidence.length > 0;

/** Compares every quote with its page. Changes the records' check dates and returns what needs a closer look. */
export function compareQuotes(records, pages, today, withdrawn = []) {
  const lost = [];
  const unread = new Map();
  let same = 0;
  let restored = 0;
  for (const entry of items(records)) {
    if (past(entry, today)) continue;
    const { item, section } = entry;
    for (const evidence of item.evidence) {
      const page = pages.get(evidence.url);
      if (!page || page.error) unread.set(evidence.url, page?.error ?? "not opened");
      else if (holds(page, evidence.excerpt)) {
        evidence.checkedAt = today;
        same++;
      } else if (page.text.length < 300) unread.set(evidence.url, "filled in by scripts");
      else lost.push({ ...entry, evidence });
    }
    // Only what this check withdrew itself: other requirements are marked unverified on purpose.
    if (section === "requirements" && item.status === "unverified" && withdrawn.includes(`${entry.record.programmeId}|${item.id}`) && item.evidence.every((e) => e.checkedAt === today)) {
      item.status = "sourced";
      restored++;
    }
  }
  return { lost, unread, same, restored };
}

const claim = ({ record, section, item }) => ({
  ...(record.kind === "scholarship" && { about: "a scholarship: a fee here is the money the student receives" }),
  programme: record.officialTitle,
  intake: record.intake,
  academicYear: record.academicYear,
  kind: section === "fees" ? "fee" : section === "dates" ? "date" : "requirement",
  ...(section === "fees" && { label: item.label, category: item.feeCategory, amount: item.amount, currency: item.currency, period: item.period, feeYear: item.academicYear }),
  ...(section === "dates" && { label: item.label, appliesTo: item.applicantCategory, date: item.date }),
  ...(section === "requirements" && { summary: item.summary, appliesTo: item.applicantCategory }),
});

/** Questions for the AI, grouped by page. The same quote used by several programmes is asked once per distinct claim. */
export function questionsByPage(lost, records, pages, knownPages, today) {
  const byPage = new Map();
  const add = (url, entry, evidence) => {
    const list = byPage.get(url) ?? byPage.set(url, new Map()).get(url);
    const ask = { ...claim(entry), oldQuote: evidence ? evidence.excerpt : null };
    const id = JSON.stringify(ask);
    (list.get(id) ?? list.set(id, { ask, targets: [] }).get(id)).targets.push({ ...entry, evidence });
  };
  for (const { evidence, ...entry } of lost) add(evidence.url, entry, open(entry) ? null : evidence);
  // Values nobody had published yet: look again only when the page itself has changed.
  for (const entry of items(records)) {
    if (!open(entry) || past(entry, today)) continue;
    for (const url of new Set(entry.item.evidence.map((e) => e.url))) {
      const page = pages.get(url);
      if (page && !page.error && knownPages[url] !== page.hash && !lost.some((l) => l.item === entry.item)) add(url, entry, null);
    }
  }
  return new Map([...byPage].map(([url, list]) => [url, [...list.values()].map((q, i) => ({ ...q, id: `q${i + 1}` }))]));
}

/** Applies one suggestion to one value, or says why not. */
export function applyAnswer({ record, section, item, evidence }, answer, page, url, today, translations) {
  const no = (why) => ({ done: false, why });
  if (!answer || answer.verdict === "not_stated") return no("the page no longer says it");
  const quote = answer.quote?.trim() ?? "";
  if (quote.length < 4 || quote.length > 300 || !holds(page, quote)) return no("the suggested quote isn't on the page");
  const proof = { url, title: evidence?.title ?? item.evidence.find((e) => e.url === url)?.title ?? record.officialTitle, tier: evidence?.tier ?? item.evidence.find((e) => e.url === url)?.tier ?? 1, checkedAt: today, excerpt: quote };

  if (answer.verdict === "same") {
    if (!evidence) return no("there was no earlier value to confirm");
    if (carries(section, item, evidence.excerpt) && !carries(section, item, quote)) return no("the new quote doesn't carry the value");
    Object.assign(evidence, proof);
    return { done: true, change: null };
  }

  // Another page still backs the old value: two official pages now disagree.
  if (item.evidence.some((e) => e !== evidence && e.url !== url && e.checkedAt === today && carries(section, item, e.excerpt))) return no("another official page still shows the old value");
  const label = section === "requirements" ? item.summary : item.label;

  if (section === "fees") {
    const { amount, currency, period } = answer;
    if (typeof amount !== "number" || amount <= 0 || !/^[A-Z]{3}$/.test(currency ?? "") || !(record.kind === "scholarship" ? ["month", ...periods] : periods).includes(period)) return no("the new fee is incomplete");
    if (!numbersIn(quote).has(amount)) return no("the new quote doesn't carry the amount");
    if (item.amount !== null && (item.currency !== currency || item.period !== period)) return no("the fee is now in another currency or period");
    if (item.amount !== null && (amount > item.amount * 2 || amount < item.amount / 2)) return no("the fee changed by more than half");
    const before = item.amount === null ? "none" : `${item.amount} ${item.currency}`;
    item.academicYear = answer.academicYear && /^\d{4}\/\d{2}$/.test(answer.academicYear) && yearIn(quote, answer.academicYear) ? answer.academicYear : null;
    Object.assign(item, { amount, currency, period, status: "sourced", evidence: [proof] });
    delete item.note;
    return { done: true, change: `${label}: ${before} → ${amount} ${currency}` };
  }

  if (section === "dates") {
    const { date } = answer;
    const start = Number(record.academicYear.slice(0, 4));
    if (!isIso(date) || date < `${start - 1}-06-01` || date > `${start + 1}-06-30`) return no("the new date isn't for this intake");
    if (item.last && date <= item.last) return no("that is the deadline we already know has passed");
    if (!quoteHasDate(quote, date)) return no("the new quote doesn't carry the full date");
    const before = item.date ?? "none";
    Object.assign(item, { date, time: null, timezone: null, status: "confirmed", evidence: [proof] });
    delete item.note;
    return { done: true, change: `${label}: ${before} → ${date}` };
  }

  const { summaryEn, summaryBg } = answer;
  if (!summaryEn || !summaryBg || summaryEn.length > 320 || summaryBg.length > 400 || !/[а-я]/i.test(summaryBg)) return no("the new wording is incomplete");
  const allowed = numbersIn(quote);
  for (const text of [summaryEn, summaryBg]) for (const n of claimedNumbers(text)) if (!allowed.has(n)) return no(`the new wording has a number the quote doesn't: ${n}`);
  item.summary = summaryEn;
  translations[summaryEn] = summaryBg;
  item.status = "sourced";
  item.evidence = [proof];
  if (item.value) {
    const { responsible, format, minGradeBg, languageTests } = item.value;
    // Keep only what the new quote itself still states; the comparison with a student's profile relies on it.
    const value = {
      ...(responsible && { responsible }),
      ...(format && { format }),
      ...(minGradeBg !== undefined && allowed.has(minGradeBg) && { minGradeBg }),
      ...(languageTests?.every((l) => allowed.has(l.min)) && { languageTests: languageTests.map(({ test, min }) => ({ test, min })) }),
    };
    if (Object.keys(value).length) item.value = value;
    else delete item.value;
  }
  return { done: true, change: `${label} → ${summaryEn}` };
}

/** Second run in a row without support: stop showing the value as a fact. */
export function withdraw({ section, item, evidence }) {
  const others = item.evidence.filter((e) => e !== evidence);
  if (others.some((e) => carries(section, item, e.excerpt)) || (others.length > 0 && !carries(section, item, evidence.excerpt))) {
    item.evidence = others;
    return "dropped one source, others remain";
  }
  item.status = "unverified";
  delete item.note;
  if (section === "fees") item.amount = null;
  else if (section === "dates") item.date = null;
  else delete item.value;
  return "no longer shown as a fact";
}

/** A record is as fresh as its oldest source. Dates already past don't count. */
export function refreshRecordDates(records, today) {
  for (const record of records) {
    const checks = [...items([record])].filter((e) => !past(e, today)).flatMap((e) => e.item.evidence.map((x) => x.checkedAt));
    if (checks.length) record.checkedAt = checks.sort()[0];
  }
}

/** What a visitor reads, without the quotes behind it and the days we looked. */
export const factsOf = (entry) => JSON.stringify(entry, (key, value) => (["evidence", "checkedAt", "changedAt"].includes(key) ? undefined : value));

/** Search engines stop trusting dates that move without a change, so only a changed fact gets today's date. */
export function markChanges(entries, before, today) {
  entries.forEach((entry, i) => {
    if (factsOf(entry) !== before[i].facts) entry.changedAt = today;
    else entry.changedAt ??= before[i].checkedAt;
    if (entry.changedAt === undefined) delete entry.changedAt;
  });
}

/**
 * Scholarships come round every year. Once every closing date of a round has
 * passed, the record moves to the next round and its dates wait for the page to
 * publish them; the old date stays as `last`.
 */
export function rollOver(scholarships, today) {
  for (const s of scholarships) {
    const closing = s.dates.filter((d) => d.type === "application_close" && d.date);
    if (closing.length === 0 || closing.some((d) => d.date >= today)) continue;
    const next = Number(s.round.slice(0, 4)) + 1;
    s.round = `${next}/${String(next + 1).slice(2)}`;
    for (const d of s.dates) {
      if (!d.date) continue;
      Object.assign(d, { last: d.date, date: null, time: null, status: "unverified", academicYear: s.round, intake: s.round });
      delete d.note;
    }
  }
}

/** Scholarships in the shape the check works on. The arrays are shared, so its changes land in the originals. */
export const scholarshipRecords = (scholarships) =>
  scholarships
    .filter((s) => s.requirements.length > 0)
    .map((s) => ({ kind: "scholarship", programmeId: `scholarship:${s.id}`, officialTitle: s.name, intake: s.round, academicYear: s.round, checkedAt: s.checkedAt, requirements: s.requirements, fees: s.awards, dates: s.dates }));
