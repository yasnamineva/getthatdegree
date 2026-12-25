// Search, filters and sorting for the programme and university finder.
// Pure functions: the page keeps its whole state in the URL, so a search can be
// shared or bookmarked. A programme whose fee, length or deadline we haven't
// confirmed is never treated as a match for a filter on that fact.

import { tuitionFor } from "@/lib/budget";
import { getUniversity } from "@/lib/catalog";
import { getField } from "@/lib/fields";
import { daysBetween } from "@/lib/format";
import { fitLabels, type FitLabel } from "@/lib/matching";
import type { Programme, University } from "@/lib/types";

export const sorts = ["official", "fit", "fee", "deadline", "name"] as const;
export type Sort = (typeof sorts)[number];
export type View = "programmes" | "universities";
export type DeadlineFilter = "" | "open" | "month";

export const feeCaps = [0, 1000, 3000, 10000, 20000] as const;

export type Filters = {
  view: View;
  q: string;
  countries: string[];
  field: string;
  level: string;
  language: string;
  /** Yearly tuition in euros, at most; null for any. */
  maxFee: number | null;
  /** Length in years, at most; null for any. */
  maxYears: number | null;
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
  level: "",
  language: "",
  maxFee: null,
  maxYears: null,
  deadline: "",
  unknown: false,
  sourced: false,
  shortlisted: false,
  sort: "official",
};

type Params = { get(name: string): string | null; getAll(name: string): string[] };

const wholeNumber = (value: string | null) => (value !== null && /^\d{1,6}$/.test(value) ? Number(value) : null);

export function readFilters(params: Params): Filters {
  const sort = params.get("sort") as Sort;
  const deadline = params.get("deadline");
  return {
    view: params.get("view") === "programmes" ? "programmes" : "universities",
    q: (params.get("q") ?? "").slice(0, 100),
    countries: [...new Set(params.getAll("country").filter(Boolean))],
    field: params.get("field") ?? "",
    level: params.get("level") ?? "",
    language: params.get("language") ?? "",
    maxFee: wholeNumber(params.get("fee")),
    maxYears: wholeNumber(params.get("years")),
    deadline: deadline === "open" || deadline === "month" ? deadline : "",
    unknown: params.get("unknown") === "1",
    sourced: params.get("sourced") === "1",
    shortlisted: params.get("shortlist") === "1",
    sort: sorts.includes(sort) ? sort : "official",
  };
}

export function writeFilters(f: Filters): string {
  const p = new URLSearchParams();
  if (f.view !== "universities") p.set("view", f.view);
  if (f.q.trim()) p.set("q", f.q.trim());
  f.countries.forEach((c) => p.append("country", c));
  if (f.field) p.set("field", f.field);
  if (f.level) p.set("level", f.level);
  if (f.language) p.set("language", f.language);
  if (f.maxFee !== null) p.set("fee", String(f.maxFee));
  if (f.maxYears !== null) p.set("years", String(f.maxYears));
  if (f.deadline) p.set("deadline", f.deadline);
  if (f.unknown) p.set("unknown", "1");
  if (f.sourced) p.set("sourced", "1");
  if (f.shortlisted) p.set("shortlist", "1");
  if (f.sort !== "official") p.set("sort", f.sort);
  return p.toString();
}

/** Filters the student has set, leaving out the view, the order and `unknown`, which only widens others. */
export const activeCount = (f: Filters) =>
  f.countries.length + [f.q.trim(), f.field, f.level, f.language, f.maxFee !== null, f.maxYears !== null, f.deadline, f.sourced, f.shortlisted].filter(Boolean).length;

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
  const text = plain([p.name, p.record?.officialTitle ?? "", u.name, u.city, t(u.city), u.country, t(u.country), p.field, label, t(label)].join(" "));
  return words.every((w) => text.includes(w));
}

function matchesChoices(p: Programme, f: Filters, ctx: FinderContext) {
  const u = getUniversity(p.universityId);
  return (
    (f.countries.length === 0 || f.countries.includes(u.country)) &&
    (!f.field || p.fieldId === f.field) &&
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
};

/** Known values first, in order; unknown ones last. */
const nullsLast = (a: number | string | null | undefined, b: number | string | null | undefined) =>
  a == null ? (b == null ? 0 : 1) : b == null ? -1 : a < b ? -1 : a > b ? 1 : 0;

export function findProgrammes(list: Programme[], f: Filters, ctx: FinderContext): Found {
  let unconfirmed = 0;
  const results = list.filter((p) => {
    if (!matchesChoices(p, f, ctx)) return false;
    const verdict = facts(p, f, ctx);
    if (verdict === "unknown" && !f.unknown) unconfirmed++;
    return verdict === "yes" || (verdict === "unknown" && f.unknown);
  });
  const official = (a: Programme, b: Programme) => Number(Boolean(b.record)) - Number(Boolean(a.record));
  const order: Record<Sort, (a: Programme, b: Programme) => number> = {
    official,
    name: (a, b) => a.name.localeCompare(b.name),
    fee: (a, b) => nullsLast(tuitionFor(a, ctx.euCitizen), tuitionFor(b, ctx.euCitizen)),
    deadline: (a, b) => nullsLast(nextApplicationDate(a, ctx.today), nextApplicationDate(b, ctx.today)),
    fit: (a, b) => {
      const x = ctx.fits?.get(a.id);
      const y = ctx.fits?.get(b.id);
      if (!x || !y) return 0;
      return fitLabels.indexOf(x.fit) - fitLabels.indexOf(y.fit) || (y.score ?? -1) - (x.score ?? -1);
    },
  };
  return { results: results.sort((a, b) => order[f.sort](a, b) || official(a, b)), unconfirmed };
}

/** How many programmes each country would give with the other filters kept. */
export function countryCounts(list: Programme[], f: Filters, ctx: FinderContext) {
  const counts = new Map<string, number>();
  for (const p of findProgrammes(list, { ...f, countries: [], sort: "official" }, ctx).results) {
    const { country } = getUniversity(p.universityId);
    counts.set(country, (counts.get(country) ?? 0) + 1);
  }
  return counts;
}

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

/** Same field at other universities: sourced ones and the same level first. */
export function similarProgrammes(list: Programme[], to: Programme, limit = 4): Programme[] {
  const rank = (p: Programme) => (p.level === to.level ? 2 : 0) + (p.record ? 1 : 0);
  return list.filter((p) => p.fieldId === to.fieldId && p.universityId !== to.universityId).sort((a, b) => rank(b) - rank(a)).slice(0, limit);
}
