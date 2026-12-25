// Budget model shared by the student's calculator (/money) and the parent
// view's family budget. Tuition comes from sourced records and is null when we
// have none; living and one-off costs are estimates from src/lib/costs.ts.

import type { T } from "@/i18n/translate";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { livingCost, MONTHS_PER_YEAR, oneOffCosts } from "@/lib/costs";
import type { FeeRecord } from "@/lib/evidence";
import { tuitionFee } from "@/lib/records";
import type { StudentState } from "@/lib/student-store";
import type { Programme } from "@/lib/types";

/** An amount with its ISO currency code, e.g. "EUR 2,601" or "2601 EUR" in Bulgarian. */
export function money(amount: number, currency = "EUR", locale = "en") {
  const n = amount.toLocaleString(locale === "bg" ? "bg-BG" : "en-GB", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 });
  return locale === "bg" ? `${n} ${currency}` : `${currency} ${n}`;
}

/** Totals that include estimated living costs: hundreds only, so they don't look exact. */
export const roundEstimate = (amount: number) => Math.round(amount / 100) * 100;

const periodTexts: Record<NonNullable<FeeRecord["period"]>, string> = {
  year: "{amount} per year",
  semester: "{amount} per semester",
  total: "{amount} for the whole programme",
  once: "{amount}, paid once",
};

/** A fee as the university publishes it: original currency, no conversion. */
export function feeText(fee: FeeRecord, t: T, locale = "en") {
  if (fee.amount === null || !fee.currency) return t("Not verified yet");
  if (fee.amount === 0) return t("No fee");
  const amount = money(fee.amount, fee.currency, locale);
  const text = fee.period ? t(periodTexts[fee.period], { amount }) : amount;
  return fee.isMaximum ? t("up to {amount}", { amount: text }) : text;
}

/** Yearly tuition in euros for this student. The records only settle the fee for Bulgarian (EU) citizens. */
export const tuitionFor = (programme: Programme, euCitizen: boolean) => (euCitizen ? programme.tuitionEurPerYear : null);

/** One line for lists: the published fee, with euros when it's set in another currency. */
export function tuitionText(programme: Programme, t: T, locale = "en", euCitizen = true) {
  const eur = tuitionFor(programme, euCitizen);
  const fee = euCitizen ? tuitionFee(programme.record) : undefined;
  if (!fee) return t("Not verified yet");
  let text = fee.amount === 0 ? t("No tuition fee") : feeText(fee, t, locale);
  if (fee.amount && fee.currency !== "EUR" && eur !== null) text = t("{fee} (about {eur} per year)", { fee: text, eur: money(eur, "EUR", locale) });
  const { academicYear } = fee;
  if (!academicYear) return `${text}, ${t("year not stated by the source")}`;
  return academicYear === programme.record?.academicYear ? text : `${text}, ${t("fee for {year}", { year: academicYear })}`;
}

export type Item =
  | { kind: "programme"; id: string }
  | { kind: "city"; city: string; country: string; tuition: number; years: number };

export type Budget = { items: Item[]; familyBudget: number; euCitizen: boolean };

export const MAX_ITEMS = 4;

export function initialBudget(state: StudentState): Budget {
  const saved = state.budget as Partial<Budget> | null;
  if (saved?.items) {
    return {
      items: saved.items,
      familyBudget: saved.familyBudget ?? 15000,
      euCitizen: saved.euCitizen ?? state.details.euCitizen ?? true,
    };
  }
  return {
    items: state.shortlist
      .filter((id) => getProgramme(id))
      .slice(0, MAX_ITEMS)
      .map((id) => ({ kind: "programme" as const, id })),
    familyBudget: saved?.familyBudget ?? state.wizard?.budgetEurPerYear ?? 15000,
    euCitizen: state.details.euCitizen ?? true,
  };
}

export type Estimate = {
  key: string;
  title: string;
  subtitle: string;
  years: number;
  /** Null when no sourced fee applies to this student. Never treat it as zero. */
  tuitionYear: number | null;
  /** Tuition is the top of an income-based scale: totals are "up to". */
  tuitionIsMaximum: boolean;
  livingYear: number;
  oneOff: number;
  annualExtras: number;
  isFallback: boolean;
  /** City-only items are labelled "(custom)" at render. */
  custom: boolean;
  city: string;
  country: string;
};

export function estimate(item: Item, euCitizen: boolean): Estimate | null {
  let city: string, country: string, tuitionYear: number | null, years: number, title: string;
  let tuitionIsMaximum = false;
  if (item.kind === "programme") {
    const p = getProgramme(item.id);
    if (!p) return null;
    ({ city, country } = getUniversity(p.universityId));
    years = p.durationYears;
    title = p.name;
    tuitionYear = tuitionFor(p, euCitizen);
    tuitionIsMaximum = tuitionYear !== null && Boolean(tuitionFee(p.record)?.isMaximum);
  } else {
    ({ city, country } = item);
    tuitionYear = item.tuition;
    years = item.years;
    title = city;
  }
  const living = livingCost(city, country);
  // "(per year)" one-off items, such as insurance or the UK health surcharge, recur annually.
  const extras = oneOffCosts(country);
  const annualExtras = extras.filter((e) => e.label.includes("per year")).reduce((s, e) => s + e.amount, 0);
  const oneOff = extras.filter((e) => !e.label.includes("per year")).reduce((s, e) => s + e.amount, 0);
  return {
    key: item.kind === "programme" ? item.id : `${city}-${country}`,
    title,
    subtitle: `${city}, ${country}`,
    years,
    tuitionYear,
    tuitionIsMaximum,
    livingYear: living.monthly * MONTHS_PER_YEAR,
    oneOff,
    annualExtras,
    isFallback: living.isFallback,
    custom: item.kind === "city",
    city,
    country,
  };
}

/** First-year cost of everything except tuition. Always known, so it can stand alone when the fee isn't. */
export const firstYearBesidesTuition = (e: Estimate) => e.livingYear + e.annualExtras + e.oneOff;

// Totals are null while tuition is unknown: a total without it would look cheaper than it is.
export const perYear = (e: Estimate) => (e.tuitionYear === null ? null : e.tuitionYear + e.livingYear + e.annualExtras);
export const firstYear = (e: Estimate) => (e.tuitionYear === null ? null : e.tuitionYear + firstYearBesidesTuition(e));
export const degree = (e: Estimate) => {
  const year = perYear(e);
  return year === null ? null : year * e.years + e.oneOff;
};
