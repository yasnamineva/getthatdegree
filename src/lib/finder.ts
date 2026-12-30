// Search, filters and sorting for the programme and university finder.
// Pure functions: the page keeps its whole state in the URL, so a search can be
// shared or bookmarked. A programme whose fee, length, start or deadline we
// haven't confirmed is never treated as a match for a filter on that fact.

import { tuitionFor } from "@/lib/budget";
import { getUniversity } from "@/lib/catalog";
import { getField } from "@/lib/fields";
import { daysBetween } from "@/lib/format";
import { fitLabels, type FitLabel } from "@/lib/matching";
import { byPopularity } from "@/lib/popularity";
import { programmeName } from "@/lib/programme-name";
import { getSubject, subjectsOf } from "@/lib/subjects";
import type { Programme, University } from "@/lib/types";
import { uniName } from "@/lib/university-name";

export const sorts = ["popular", "fit", "fee", "deadline", "name"] as const;
export type Sort = (typeof sorts)[number];
export type View = "programmes" | "universities";
export type DeadlineFilter = "" | "open" | "month";

/** Seasons first, then single months. "spring" is the southern hemisphere's first semester. */
export const starts = ["autumn", "aug", "sep", "oct", "spring"] as const;
export type StartFilter = "" | (typeof starts)[number];

export const feeCaps = [0, 1000, 3000, 10000, 20000] as const;

export type Filters = {
  view: View;
  q: string;
  countries: string[];
  field: string;
  /** Subject id, finer than the field. */
  subject: string;
  level: string;
  language: string;
  /** Yearly tuition in euros, at most; null for any. */
  maxFee: number | null;
  /** Length in years, at most; null for any. */
  maxYears: number | null;
  /** Exact length in years; null for any. Never set together with maxYears. */
  years: number | null;
  start: StartFilter;
  deadline: DeadlineFilter;
  /** Also list programmes where the filtered fact isn't confirmed. */
  unknown: boolean;
  sourced: boolean;
  shortlisted: boolean;
  sort: Sort;
};

export const noFilters: Filters = {
  view: "universities",
  q: "",
  countries: [],
  field: "",
  subject: "",
  level: "",
  language: "",
  maxFee: null,
  maxYears: null,
  years: null,
  start: "",
  deadline: "",
  unknown: false,
  sourced: false,
  shortlisted: false,
  sort: "popular",
};

type Params = { get(name: string): string | null; getAll(name: string): string[] };

const wholeNumber = (value: string | null) => (value !== null && /^\d{1,6}$/.test(value) ? Number(value) : null);

export function readFilters(params: Params): Filters {
  const sort = params.get("sort") as Sort;
  const deadline = params.get("deadline");
  const start = params.get("start") as (typeof starts)[number];
  const length = params.get("length");
  const years = length && /^\d(\.5)?$/.test(length) ? Number(length) : null;
  return {
    view: params.get("view") === "programmes" ? "programmes" : "universities",
    q: (params.get("q") ?? "").slice(0, 100),
    countries: [...new Set(params.getAll("country").filter(Boolean))],
    field: params.get("field") ?? "",
    subject: getSubject(params.get("subject") ?? "")?.id ?? "",
    level: params.get("level") ?? "",
    language: params.get("language") ?? "",
    maxFee: wholeNumber(params.get("fee")),
    maxYears: years === null ? wholeNumber(params.get("years")) : null,
    years,
    start: starts.includes(start) ? start : "",
    deadline: deadline === "open" || deadline === "month" ? deadline : "",
    unknown: params.get("unknown") === "1",
    sourced: params.get("sourced") === "1",
    shortlisted: params.get("shortlist") === "1",
    sort: sorts.includes(sort) ? sort : "popular",
  };
}

export function writeFilters(f: Filters): string {
  const p = new URLSearchParams();
  if (f.view !== "universities") p.set("view", f.view);
  if (f.q.trim()) p.set("q", f.q.trim());
  f.countries.forEach((c) => p.append("country", c));
  if (f.field) p.set("field", f.field);
  if (f.subject) p.set("subject", f.subject);
  if (f.level) p.set("level", f.level);
  if (f.language) p.set("language", f.language);
  if (f.maxFee !== null) p.set("fee", String(f.maxFee));
  if (f.maxYears !== null) p.set("years", String(f.maxYears));
  if (f.years !== null) p.set("length", String(f.years));
  if (f.start) p.set("start", f.start);
  if (f.deadline) p.set("deadline", f.deadline);
  if (f.unknown) p.set("unknown", "1");
  if (f.sourced) p.set("sourced", "1");
  if (f.shortlisted) p.set("shortlist", "1");
  if (f.sort !== "popular") p.set("sort", f.sort);
  return p.toString();
}

/** Filters the student has set, leaving out the view, the order and `unknown`, which only widens others. */
export const activeCount = (f: Filters) =>
  f.countries.length + [f.q.trim(), f.field, f.subject, f.level, f.language, f.maxFee !== null, f.maxYears !== null, f.years !== null, f.start, f.deadline, f.sourced, f.shortlisted].filter(Boolean).length;

const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

export type Fit = { fit: FitLabel; score: number | null };

export type FinderContext = {
  /** ISO date, or null before the browser has told us. */
  today: string | null;
  euCitizen: boolean;
  shortlist: string[];
  t: (key: string) => string;
  /** Empty until the student has told us what they want. */
  fits?: Map<string, Fit>;
};

/** Length we can stand behind; null when the official pages didn't confirm it. */
export const yearsOf = (p: Programme) => (p.record && p.record.durationYears === null ? null : p.durationYears);

const monthNames = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** When studies begin, as far as the official page says: exact months, or only the season. */
export function startOf(p: Programme): { months: number[]; season: "autumn" | "spring" | null } {
  const text = p.intake.toLowerCase();
  const months = monthNames.flatMap((name, i) => (text.includes(name) ? [i + 1] : []));
  if (months.length) return { months, season: months[0] >= 8 ? "autumn" : months[0] <= 3 ? "spring" : null };
  // "Semester One" is only used by universities where the year starts in February or March.
  return { months, season: /autumn|fall|winter semester/.test(text) ? "autumn" : /semester one/.test(text) ? "spring" : null };
}

const startMonth = { aug: 8, sep: 9, oct: 10 };

function startsIn(p: Programme, wanted: Exclude<StartFilter, "">): Verdict {
  const { months, season } = startOf(p);
  if (season === null && !months.length) return "unknown";
  if (wanted === "autumn" || wanted === "spring") return season === wanted ? "yes" : "no";
  if (months.length) return months.includes(startMonth[wanted]) ? "yes" : "no";
  return season === "autumn" ? "unknown" : "no";
}

export const nextApplicationDate = (p: Programme, today: string | null) =>
  today ? p.deadlines.filter((d) => d.kind === "application" && d.date >= today).map((d) => d.date).sort()[0] : undefined;

type Verdict = "yes" | "no" | "unknown";

function facts(p: Programme, f: Filters, ctx: FinderContext): Verdict {
  const checks: Verdict[] = [];
  if (f.maxFee !== null) {
    const fee = tuitionFor(p, ctx.euCitizen);
    checks.push(fee === null ? "unknown" : fee <= f.maxFee ? "yes" : "no");
  }
  if (f.maxYears !== null) {
    const years = yearsOf(p);
    checks.push(years === null ? "unknown" : years <= f.maxYears ? "yes" : "no");
  }
  if (f.years !== null) {
    const years = yearsOf(p);
    checks.push(years === null ? "unknown" : years === f.years ? "yes" : "no");
  }
  if (f.start) checks.push(startsIn(p, f.start));
  if (f.deadline && ctx.today) {
    const next = nextApplicationDate(p, ctx.today);
    const known = p.deadlines.some((d) => d.kind === "application");
    checks.push(!known ? "unknown" : next && (f.deadline === "open" || daysBetween(ctx.today, next) >= 30) ? "yes" : "no");
  }
  return checks.includes("no") ? "no" : checks.includes("unknown") ? "unknown" : "yes";
}

function matchesText(p: Programme, u: University, q: string, t: FinderContext["t"]) {
  const words = plain(q).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const label = getField(p.fieldId).label;
  const names = subjectsOf(p).map((id) => getSubject(id)!.label);
  const text = plain([p.name, t(p.name), p.record?.officialTitle ?? "", u.name, t(u.name), u.city, t(u.city), u.country, t(u.country), p.field, label, t(label), ...names, ...names.map(t)].join(" "));
  return words.every((w) => text.includes(w));
}

function matchesChoices(p: Programme, f: Filters, ctx: FinderContext) {
  const u = getUniversity(p.universityId);
  return (
    (f.countries.length === 0 || f.countries.includes(u.country)) &&
    (!f.field || p.fieldId === f.field) &&
    (!f.subject || subjectsOf(p).includes(f.subject)) &&
    (!f.level || p.level === f.level) &&
    (!f.language || p.language.split(" / ").includes(f.language)) &&
    (!f.sourced || Boolean(p.record)) &&
    (!f.shortlisted || ctx.shortlist.includes(p.id)) &&
    matchesText(p, u, f.q, ctx.t)
  );
}

export type Found = {
  results: Programme[];
  /** Programmes left out only because we haven't confirmed the fact being filtered on. */
  unconfirmed: number;
  /** Universities that aren't in the results only because of that. */
  unconfirmedUniversities: number;
};

/** Known values first, in order; unknown ones last. */
const nullsLast = (a: number | string | null | undefined, b: number | string | null | undefined) =>
  a == null ? (b == null ? 0 : 1) : b == null ? -1 : a < b ? -1 : a > b ? 1 : 0;

export function findProgrammes(list: Programme[], f: Filters, ctx: FinderContext): Found {
  const left: Programme[] = [];
  const results = list.filter((p) => {
    if (!matchesChoices(p, f, ctx)) return false;
    const verdict = facts(p, f, ctx);
    if (verdict === "unknown" && !f.unknown) left.push(p);
    return verdict === "yes" || (verdict === "unknown" && f.unknown);
  });
  const official = (a: Programme, b: Programme) => Number(Boolean(b.record)) - Number(Boolean(a.record));
  const popular = (a: Programme, b: Programme) => byPopularity(getUniversity(a.universityId), getUniversity(b.universityId));
  const universityName = (p: Programme) => uniName(getUniversity(p.universityId).name, ctx.t);
  const order: Record<Sort, (a: Programme, b: Programme) => number> = {
    popular,
    // By the names on the page: the university's when the list shows universities.
    name: (a, b) => (f.view === "universities" ? universityName(a).localeCompare(universityName(b)) : 0) || programmeName(a, ctx.t).localeCompare(programmeName(b, ctx.t)),
    fee: (a, b) => nullsLast(tuitionFor(a, ctx.euCitizen), tuitionFor(b, ctx.euCitizen)),
    deadline: (a, b) => nullsLast(nextApplicationDate(a, ctx.today), nextApplicationDate(b, ctx.today)),
    fit: (a, b) => {
      const x = ctx.fits?.get(a.id);
      const y = ctx.fits?.get(b.id);
      if (!x || !y) return 0;
      return fitLabels.indexOf(x.fit) - fitLabels.indexOf(y.fit) || (y.score ?? -1) - (x.score ?? -1);
    },
  };
  const listed = new Set(results.map((p) => p.universityId));
  return {
    results: results.sort((a, b) => order[f.sort](a, b) || official(a, b) || popular(a, b)),
    unconfirmed: left.length,
    unconfirmedUniversities: new Set(left.map((p) => p.universityId).filter((id) => !listed.has(id))).size,
  };
}

/** Counts what the student is looking at: programmes, or the universities that offer them. */
function countBy(results: Programme[], view: View, keysOf: (p: Programme) => string[]) {
  const seen = new Map<string, Set<string>>();
  for (const p of results)
    for (const key of keysOf(p)) seen.set(key, (seen.get(key) ?? new Set()).add(view === "universities" ? p.universityId : p.id));
  return new Map([...seen].map(([key, ids]) => [key, ids.size]));
}

/** How many results each country would give in the current view, with the other filters kept. */
export const countryCounts = (list: Programme[], f: Filters, ctx: FinderContext) =>
  countBy(findProgrammes(list, { ...f, countries: [], sort: "popular" }, ctx).results, f.view, (p) => [getUniversity(p.universityId).country]);

/** How many results each subject would give in the current view, with the other filters kept. */
export const subjectCounts = (list: Programme[], f: Filters, ctx: FinderContext) =>
  countBy(findProgrammes(list, { ...f, subject: "", sort: "popular" }, ctx).results, f.view, subjectsOf);

export type UniversityGroup = { university: University; programmes: Programme[] };

/** Same results seen by university, in the order their first programme appears. */
export function groupByUniversity(results: Programme[]): UniversityGroup[] {
  const groups = new Map<string, UniversityGroup>();
  for (const p of results) {
    const group = groups.get(p.universityId) ?? { university: getUniversity(p.universityId), programmes: [] };
    group.programmes.push(p);
    groups.set(p.universityId, group);
  }
  return [...groups.values()];
}

/** Lowest and highest confirmed yearly fee, or null when none is confirmed. */
export function feeRange(list: Programme[], euCitizen = true): [number, number] | null {
  const fees = list.map((p) => tuitionFor(p, euCitizen)).filter((n) => n !== null);
  return fees.length ? [Math.min(...fees), Math.max(...fees)] : null;
}

/** Same field at other universities: the same subject first, then the same level and sourced ones. */
export function similarProgrammes(list: Programme[], to: Programme, limit = 4): Programme[] {
  const own = subjectsOf(to);
  const rank = (p: Programme) => (subjectsOf(p).some((s) => own.includes(s)) ? 4 : 0) + (p.level === to.level ? 2 : 0) + (p.record ? 1 : 0);
  return list.filter((p) => p.fieldId === to.fieldId && p.universityId !== to.universityId).sort((a, b) => rank(b) - rank(a)).slice(0, limit);
}
