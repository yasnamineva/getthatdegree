// Scholarships, grants, loans and aid for Bulgarian students. The facts live in
// src/data/scholarships.json: every condition, amount and date carries its
// official page and an exact quote, and the source check reads them again.

import { getProgramme, getUniversity } from "@/lib/catalog";
import { money } from "@/lib/budget";
import data from "@/data/scholarships.json";
import { makeT, type T } from "@/i18n/translate";
import type { DateRecord, FeeRecord, RequirementRecord } from "@/lib/evidence";
import type { StudentState } from "@/lib/student-store";
import type { FieldId, StudyLevel } from "@/lib/types";

export type ScholarshipKind = "scholarship" | "grant" | "loan" | "aid";

/** Who can apply, by citizenship. */
export type Citizenship = "any" | "eu" | "non-eu" | "bulgarian";

/** Money for the student. A null amount means the label says it in words, e.g. "Full tuition". */
export type Award = Omit<FeeRecord, "period"> & { period: FeeRecord["period"] | "month" };

/** `last`: the deadline of the previous round, kept until the next one is published. */
export type ScholarshipDate = DateRecord & { last?: string };

export type Scholarship = {
  id: string;
  name: string;
  provider: string;
  kind: ScholarshipKind;
  /** Destination countries (University.country names), or "Multiple EU countries". */
  countries: string[];
  /** Set when, of the universities we list, it can be used at this one only. */
  universityId?: string;
  levels: StudyLevel[];
  fields: FieldId[] | "any";
  citizenship: Citizenship;
  /** "automatic": a fee discount for everyone who meets the conditions, with no separate application. */
  basis: "merit" | "need" | "merit-need" | "automatic";
  /** Missing for the ones Bulgarians can't use: we list them only so nobody loses time. */
  who?: string;
  covers?: string;
  /** Where to apply, or the official page that explains it. */
  url: string;
  /** Study year of the next round we follow, e.g. "2027/28". */
  round?: string;
  checkedAt?: string;
  /** The day a fact last changed, not the day we last looked. The sitemap shows it. */
  changedAt?: string;
  requirements: RequirementRecord[];
  awards: Award[];
  dates: ScholarshipDate[];
};

export const scholarships = data as unknown as Scholarship[];

const byId = new Map(scholarships.map((s) => [s.id, s]));
export const getScholarship = (id: string) => byId.get(id);

export const openToBulgarians = (s: Scholarship) => s.citizenship !== "non-eu";

export const documentsOf = (s: Scholarship) => s.requirements.filter((r) => r.type === "document" && r.status === "sourced");
export const conditionsOf = (s: Scholarship) => s.requirements.filter((r) => r.type !== "document" && r.status === "sourced");
const shownAwards = (s: Scholarship) => s.awards.filter((a) => a.status === "sourced");

const awardPeriods: Record<NonNullable<Award["period"]>, string> = {
  year: "{amount} per year",
  semester: "{amount} per semester",
  month: "{amount} per month",
  total: "{amount} in total",
  once: "{amount}, paid once",
};

/** The amount alone, or null when the source gives it in words. */
export function awardAmount(a: Award, t: T, locale: string) {
  if (a.amount === null || !a.currency) return null;
  const text = t(awardPeriods[a.period ?? "total"], { amount: money(a.amount, a.currency, locale) });
  return a.isMaximum ? t("up to {amount}", { amount: text }) : text;
}

/** One line for cards and facts: what the student gets. */
export function awardText(s: Scholarship, t: T, locale: string) {
  const shown = shownAwards(s);
  const words = shown.find((a) => a.amount === null);
  if (words) return t(words.label);
  const first = shown[0];
  return first ? awardAmount(first, t, locale) : null;
}

export type DeadlineState =
  | { kind: "open" | "passed"; date: string }
  /** The new round isn't announced yet. */
  | { kind: "waiting"; last: string }
  | { kind: "unknown" };

/** The nearest closing date still ahead, else what we know about the last one. */
export function deadlineOf(s: Scholarship, today: string): DeadlineState {
  const closing = s.dates.filter((d) => d.type === "application_close");
  const dates = closing.filter((d) => d.status === "confirmed" && d.date).map((d) => d.date!).sort();
  const next = dates.find((d) => d >= today);
  if (next) return { kind: "open", date: next };
  if (dates.length) return { kind: "passed", date: dates.at(-1)! };
  const last = closing.map((d) => d.last).filter((d): d is string => Boolean(d)).sort().at(-1);
  return last ? { kind: "waiting", last } : { kind: "unknown" };
}

/** Soonest deadline first, then those without a published date. */
export function byDeadline(today: string) {
  const rank = (s: Scholarship) => {
    const d = deadlineOf(s, today);
    return d.kind === "open" ? d.date : d.kind === "unknown" ? "9998" : `9999${d.kind === "waiting" ? d.last.slice(5) : d.date.slice(5)}`;
  };
  return (a: Scholarship, b: Scholarship) => rank(a).localeCompare(rank(b));
}

/** Enough official facts to answer "can I get it, how much is it, when do I apply". The rest stays in the list only. */
export function scholarshipIsForSearch(s: Scholarship) {
  if (!openToBulgarians(s) || !s.who) return false;
  const closing = s.dates.some((d) => d.type === "application_close" && (d.date || d.last));
  return conditionsOf(s).length >= 2 && (closing || shownAwards(s).length > 0);
}

/** Every open scholarship has its own page, also the ones that are not offered to search engines. */
export const scholarshipsWithPage = scholarships.filter((s) => openToBulgarians(s) && s.who);

/** Funding a Bulgarian student at this university could look into, for the levels we list there. */
export function scholarshipsAt(universityId: string, country: string, levels: StudyLevel[]) {
  return scholarshipsWithPage
    .filter((s) => s.countries.includes(country) && s.levels.some((l) => levels.includes(l)) && (!s.universityId || s.universityId === universityId) && (s.universityId || !elsewhereOnly.has(s.id)))
    .sort((a, b) => Number(Boolean(b.universityId)) - Number(Boolean(a.universityId)));
}

/** For one university or a few that this catalogue doesn't list or doesn't name, so never offered on another university's page. */
export const elsewhereOnly = new Set(["paris-saclay-masters", "stirling-europe", "coventry-eu-bursary", "worcester-eu-fee", "uca-creative-europe", "bournemouth-european-access", "portsmouth-eu-scholarship", "strathclyde-eu-engagement", "brunel-eu-bursary", "lancaster-eu", "greenwich-eu-bursary", "sunderland-eu", "westminster-eu-qualifications", "us-need-blind", "mit-aid", "knight-hennessy", "ceu-awards", "auc-asf-pathway", "bard-berlin-aid", "kaist-undergraduate", "nyuad-aid", "amherst-aid", "yale-aid", "ens-international-selection"]);

/** For one programme: also by field. */
export const scholarshipsFor = (universityId: string, country: string, level: StudyLevel, field: FieldId) =>
  scholarshipsAt(universityId, country, [level]).filter((s) => s.fields === "any" || s.fields.includes(field));

export const scholarshipsIn = (country: string) => scholarshipsWithPage.filter((s) => s.countries.includes(country));

/** UK universities that lower their fee for EU students by themselves, compared on /scholarships/uk-eu-discounts. */
export const ukDiscounts = scholarshipsWithPage.filter((s) => s.basis === "automatic" && s.countries.includes("United Kingdom")).sort((a, b) => a.provider.replace("University of ", "").localeCompare(b.provider.replace("University of ", "")));

// ---------------------------------------------------------------------------
// Matching (M10). Scores scholarships against the student's profile, wizard
// answers and shortlist. Indicative only.

export type ScholarshipMatch = { scholarship: Scholarship; score: number; reasons: string[] };

function eligibleByCitizenship(s: Scholarship, euCitizen: boolean, bulgarian: boolean) {
  if (s.citizenship === "any") return true;
  if (s.citizenship === "eu") return euCitizen;
  if (s.citizenship === "non-eu") return !euCitizen;
  return bulgarian;
}

/** Destination countries the student is considering, from the wizard and shortlist. */
export function targetCountries(state: StudentState): string[] {
  const set = new Set<string>(state.wizard?.countries ?? []);
  for (const id of state.shortlist) {
    const p = getProgramme(id);
    if (p) set.add(getUniversity(p.universityId).country);
  }
  state.profile?.countries.forEach((c) => set.add(c));
  return [...set];
}

const english = makeT({});

/** Pass `t` to get the reasons in the UI language. */
export function matchScholarships(state: StudentState, t: T = english): ScholarshipMatch[] {
  const euCitizen = state.details.euCitizen ?? true;
  const nationality = state.details.nationality?.toLowerCase();
  const bulgarian = nationality ? nationality.startsWith("bulgar") : true;
  const level = state.wizard?.level ?? state.profile?.level;
  const fields = state.wizard?.fields ?? [];
  const countries = targetCountries(state);
  const need = state.wizard?.scholarship;
  const average = state.details.averageGrade ?? state.wizard?.averageGrade;

  const matches: ScholarshipMatch[] = [];
  for (const s of scholarshipsWithPage) {
    if (!eligibleByCitizenship(s, euCitizen, bulgarian)) continue;
    if (level && !s.levels.includes(level)) continue;

    let score = 0;
    const reasons: string[] = [];
    const countryHit = s.countries.find((c) => countries.includes(c));
    if (countryHit) {
      score += 3;
      reasons.push(t("You are considering {country}", { country: t(countryHit) }));
    } else if (s.countries.includes("Multiple EU countries") && countries.length > 0) {
      score += 1;
      reasons.push(t("Open across many European countries"));
    }
    if (s.fields === "any") {
      score += 0.5;
    } else {
      const hit = s.fields.find((f) => fields.includes(f));
      if (hit) {
        score += 2;
        reasons.push(t("Matches your field of study"));
      } else if (fields.length > 0) {
        continue;
      }
    }
    if (level) reasons.push(level === "bachelor" ? t("Open to bachelor students") : t("Open to master students"));
    if (s.citizenship === "bulgarian") {
      score += 1;
      reasons.push(t("Reserved for Bulgarian citizens"));
    }
    if (need === "essential" && s.basis !== "merit" && s.basis !== "automatic") {
      score += 1;
      reasons.push(t("Need-based: considers family finances"));
    }
    if (s.basis === "automatic") score -= 1; // one of many, so it shouldn't push out awards that fit better
    else if (s.basis !== "need" && average !== undefined && average >= 5.5) {
      score += 1;
      reasons.push(t("Merit-based, and your average is {average}", { average: average.toFixed(2) }));
    }
    if (score >= 1) matches.push({ scholarship: s, score, reasons });
  }
  return matches.sort((a, b) => b.score - a.score);
}

export const scholarshipCountries = [...new Set(scholarshipsWithPage.flatMap((s) => s.countries))].sort();
