// Turns a programme and its record into what the model may see. Every value
// carries its status, source and checked date; a missing value is written as
// "not verified" so there is no gap to fill from memory.

import { getUniversity } from "@/lib/catalog";
import { livingCost, oneOffCosts } from "@/lib/costs";
import { getCountry } from "@/lib/countries";
import { effectiveDateStatus, isHumanVerified, isStaleDate, isStaleRecord, type DateRecord, type Evidence, type FeeRecord } from "@/lib/evidence";
import { exchangeRates, toEur, tuitionFee } from "@/lib/records";
import type { Programme } from "@/lib/types";

export const NOT_VERIFIED = "not verified";

const orUnknown = <T>(v: T | null | undefined): T | typeof NOT_VERIFIED => (v === null || v === undefined || v === "" ? NOT_VERIFIED : v);
const proof = (list: Evidence[]) => list.slice(0, 3).map((e) => ({ url: e.url, checkedAt: e.checkedAt, quote: e.excerpt.slice(0, 300), official: e.tier <= 2 }));

export function dataStatus(p: Programme, today: string) {
  const r = p.record;
  if (!r) return "no sourced data yet: requirements, fees and dates are not verified";
  if (r.status === "withdrawn" || r.status === "archived" || r.activeForIntake === false) return "this programme is not confirmed to take students for this intake";
  if (isStaleRecord(r.checkedAt, today)) return "sourced, but the check is old: confirm everything on the official page";
  return isHumanVerified(r, today) ? "sourced and reviewed by a person" : "sourced from official pages, which are checked again automatically at least once a month";
}

/** The catalogue falls back to an assumed language; the model must see that it isn't sourced. */
export const languageFact = (p: Programme) => (p.record?.teachingLanguages.length ? p.record.teachingLanguages.join(", ") : `${NOT_VERIFIED} (listed as ${p.language})`);

export function feeFacts(f: FeeRecord) {
  const known = f.status === "sourced" && f.amount !== null;
  const eur = known && f.currency && f.currency !== "EUR" ? toEur(f.amount!, f.currency) : null;
  return {
    kind: f.kind,
    label: f.label,
    feeCategory: f.feeCategory,
    appliesToBulgarianCitizens: f.appliesToBulgarian === null ? NOT_VERIFIED : f.appliesToBulgarian ? "yes" : "no",
    amount: known ? f.amount : NOT_VERIFIED,
    ...(known && f.isMaximum && { amountMeaning: 'maximum: the fee depends on income, so always say "up to"' }),
    currency: orUnknown(f.currency),
    period: orUnknown(f.period),
    academicYear: f.academicYear ?? (known ? "the source doesn't state the year: say so" : NOT_VERIFIED),
    ...(eur !== null && { approxEur: eur, exchangeRate: { date: exchangeRates.date, source: exchangeRates.source } }),
    status: f.status === "conflicting" ? "conflicting: official pages disagree, don't rely on either value" : known ? "sourced" : NOT_VERIFIED,
    ...(f.note && { note: f.note }),
    sources: proof(f.evidence),
  };
}

export function dateFacts(d: DateRecord, today: string) {
  const status = effectiveDateStatus(d, today);
  const conflicting = Boolean(d.conflict);
  const confirmed = !conflicting && d.date !== null && d.status === "confirmed";
  return {
    label: d.label,
    type: d.type,
    date: confirmed ? d.date! : NOT_VERIFIED,
    ...(!confirmed && !conflicting && d.date && { unconfirmedDate: d.date }),
    state: conflicting
      ? "conflicting: official pages disagree, ask the admissions office"
      : status === "expired"
        ? "passed: this date is over, never present it as upcoming"
        : status === "confirmed"
          ? isStaleDate(d.evidence[0]?.checkedAt ?? "1970-01-01", today)
            ? "confirmed earlier, but the check is over a month old: check the official page again"
            : "upcoming, stated on an official page"
          : status === "unverified"
            ? "not verified: the university hasn't confirmed this date for this intake"
            : `${status}: not confirmed by the university, never present it as a deadline`,
    time: d.time ?? "not stated",
    timezone: d.timezone ?? "not stated",
    academicYear: d.academicYear,
    intake: d.intake,
    applicantCategory: d.applicantCategory,
    ...(d.conflict && { conflict: d.conflict }),
    ...(d.note && { note: d.note }),
    sources: proof(d.evidence),
  };
}

/** What a student would ask about that we have no reliable value for. */
export function missingFacts(p: Programme, today: string) {
  const r = p.record;
  const missing: string[] = [];
  const has = (type: string) => r?.requirements.some((q) => q.type === type && q.status === "sourced");
  if (!has("academic")) missing.push("academic entry requirements");
  if (!has("language")) missing.push("language requirement");
  if (!has("document")) missing.push("required documents");
  if (!tuitionFee(r)) missing.push("tuition for Bulgarian (EU) citizens");
  if (!r?.dates.some((d) => d.type === "application_close" && !d.conflict && effectiveDateStatus(d, today) === "confirmed")) missing.push("upcoming application deadline");
  if (r && r.activeForIntake === null) missing.push("whether it takes students for this intake");
  return missing;
}

export function programmeFacts(p: Programme, today: string) {
  const u = getUniversity(p.universityId);
  const r = p.record;
  const living = livingCost(u.city, u.country);
  return {
    id: p.id,
    name: p.name,
    ...(r && { officialTitle: r.officialTitle }),
    university: u.name,
    city: u.city,
    country: u.country,
    level: p.level,
    language: languageFact(p),
    durationYears: p.durationYears,
    intake: p.intake,
    applicationRoute: p.applicationRoute,
    dataStatus: dataStatus(p, today),
    checkedAt: p.lastVerified ?? NOT_VERIFIED,
    officialPages: { programme: p.sourceUrl, ...(r && { admissions: r.admissionsUrl, portal: r.applicationPortal ?? NOT_VERIFIED }) },
    requirements: r?.requirements.length
      ? r.requirements.map((q) => ({
          type: q.type,
          summary: q.summary,
          mandatory: q.mandatory,
          ...(q.condition && { condition: q.condition }),
          applicantCategory: q.applicantCategory,
          status: q.status === "conflicting" ? "conflicting: official pages disagree, ask the admissions office" : q.status === "sourced" ? "sourced" : NOT_VERIFIED,
          ...(q.value?.responsible && { providedBy: q.value.responsible }),
          ...(q.value?.format && { format: q.value.format }),
          sources: proof(q.evidence),
        }))
      : NOT_VERIFIED,
    fees: r?.fees.length ? r.fees.map(feeFacts) : NOT_VERIFIED,
    dates: r?.dates.length ? r.dates.map((d) => dateFacts(d, today)) : NOT_VERIFIED,
    notVerified: missingFacts(p, today),
    ...(r?.unresolvedQuestions.length && { openQuestions: r.unresolvedQuestions }),
    livingCostEstimate: { eurPerMonth: living.monthly, note: "our rough estimate for one student (rent, food, transport, other), not an official figure" },
  };
}

export function costFacts(p: Programme) {
  const u = getUniversity(p.universityId);
  const living = livingCost(u.city, u.country);
  const range = getCountry(u.country)?.livingCostMonthly;
  const fee = tuitionFee(p.record);
  const perYear = living.monthly * 12;
  return {
    id: p.id,
    name: p.name,
    university: u.name,
    city: u.city,
    country: u.country,
    tuitionEurPerYear: orUnknown(p.tuitionEurPerYear),
    ...(fee?.isMaximum && { tuitionMeaning: 'maximum for the highest income band: say "up to", for the total too' }),
    tuitionDetail: fee ? feeFacts(fee) : `${NOT_VERIFIED}: we have no sourced fee for Bulgarian citizens. Check ${p.sourceUrl}`,
    livingEurPerMonth: { estimate: living.monthly, breakdown: living.breakdown, ...(range && { countryRange: range }), note: "rough estimate, not an official figure" },
    livingEurPerYear: perYear,
    totalEurPerYear:
      p.tuitionEurPerYear === null ? `${NOT_VERIFIED}: tuition is unknown, so there is no total. Living costs alone are about ${perYear} EUR a year` : p.tuitionEurPerYear + perYear,
    totalCovers: "tuition and estimated living costs only; otherFees and oneOffEstimates come on top",
    otherFees: p.record?.fees.filter((f) => f.kind !== "tuition").map(feeFacts) ?? NOT_VERIFIED,
    oneOffEstimates: oneOffCosts(u.country),
    durationYears: p.durationYears,
  };
}

const addDays = (iso: string, days: number) => new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10);

/** §5.5 reminder offer: only for confirmed future dates, and only points still ahead. */
export const reminderPoints = (date: string, today: string) =>
  [30, 14, 7, 2].map((days) => ({ daysBefore: days, date: addDays(date, -days) })).filter((r) => r.date > today);

export function deadlineFacts(p: Programme, today: string) {
  const u = getUniversity(p.universityId);
  const dates = (p.record?.dates ?? [])
    .map((d) => {
      const facts = dateFacts(d, today);
      const confirmed = facts.date !== NOT_VERIFIED && effectiveDateStatus(d, today) === "confirmed";
      return { ...facts, ...(confirmed && d.type !== "application_open" && { suggestedReminders: reminderPoints(facts.date, today) }) };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
  return {
    id: p.id,
    name: p.name,
    university: u.name,
    intake: p.intake,
    dates: dates.length ? dates : `${NOT_VERIFIED}: we hold no sourced dates for this intake. Check ${p.sourceUrl}`,
    notVerified: missingFacts(p, today).filter((m) => m.includes("deadline") || m.includes("intake")),
  };
}
