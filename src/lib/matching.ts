// Programme matching for the University Wizard (instructions §5.3). Mandatory
// requirements are gates; the weighted score only orders programmes that have
// the same fit label. Fit labels are guidance, never an admissions decision,
// and the score is never shown as a chance of getting in.
// Every user-visible string goes through `t` (English keys, see src/i18n).

import { money, tuitionFor } from "@/lib/budget";
import { getProgramme, getUniversity, programmes } from "@/lib/catalog";
import { livingCost, MONTHS_PER_YEAR } from "@/lib/costs";
import { compareWithProfile, english, isBulgarian, languagesIn, showsLanguage, type ComparisonRow } from "@/lib/eligibility";
import { isStaleDate, isStaleRecord } from "@/lib/evidence";
import { getField } from "@/lib/fields";
import { daysBetween, formatDate } from "@/lib/format";
import { exchangeRates, tuitionFee } from "@/lib/records";
import type { StudentState } from "@/lib/student-store";
import type { T } from "@/i18n/translate";
import type { AssessmentResult, Deadline, ProfileDetails, Programme, University, WizardAnswers } from "@/lib/types";

export type FitLabel = "strong_fit" | "possible_fit" | "needs_information" | "not_currently_matching" | "deadline_risk";

/** Display order. */
export const fitLabels: FitLabel[] = ["strong_fit", "possible_fit", "deadline_risk", "needs_information", "not_currently_matching"];

export const fitInfo: Record<FitLabel, { name: string; blurb: string }> = {
  strong_fit: { name: "Strong fit", blurb: "What we know about you lines up with the published requirements and your wishes. It's not a promise of a place." },
  possible_fit: { name: "Possible fit", blurb: "It could suit you, but at least one important point still needs to be confirmed." },
  needs_information: { name: "Needs information", blurb: "We can't tell yet because a detail is missing from your profile." },
  not_currently_matching: { name: "Not matching now", blurb: "A published requirement doesn't appear to be met, or the programme isn't open for this intake." },
  deadline_risk: { name: "Deadline risk", blurb: "The application deadline is less than 30 days away or has passed." },
};

/** Weights out of 100 (§5.3 example values, still to be validated with students). */
export const matchWeights = { subject: 25, academic: 25, language: 15, budget: 15, location: 10, deadline: 10 };
export type Dimension = keyof typeof matchWeights;

export const dimensionLabels: Record<Dimension, string> = {
  subject: "Subject",
  academic: "School results and subjects",
  language: "Language",
  budget: "Budget",
  location: "Place",
  deadline: "Start and deadline",
};

export const DEADLINE_RISK_DAYS = 30;

export type DimensionResult = {
  dimension: Dimension;
  weight: number;
  /** 0 to 1, or null when we don't know enough to score it. */
  score: number | null;
  note: string;
};

export type BudgetFit = "within" | "stretch" | "over" | "unknown";

export type DeadlineInfo = {
  /** `none`: no confirmed date for this intake. */
  state: "open" | "soon" | "passed" | "none";
  deadline?: Deadline;
  /** Further application rounds after `deadline`. */
  later: Deadline[];
  /** One sentence with the date, or the reason there is none. */
  text: string;
  checkedAt?: string;
};

export type ProgrammeMatch = {
  programme: Programme;
  university: University;
  fit: FitLabel;
  /** 0 to 100 over the dimensions we know; null when we know none. For ordering only. */
  score: number | null;
  breakdown: DimensionResult[];
  reasons: string[];
  concerns: string[];
  missing: {
    /** What the student can add. */
    student: { text: string; href: string }[];
    /** What we haven't verified on the university's side. */
    source: string[];
  };
  costCaveats: string[];
  tuition: number | null;
  /** The fee is the top of an income-based scale, so this student may pay less. */
  tuitionIsMaximum: boolean;
  living: number;
  /** Null when tuition is unknown. */
  yearlyCost: number | null;
  budgetFit: BudgetFit;
  deadline: DeadlineInfo;
  links: { programme: string; admissions: string | null };
  nextAction: { label: string; href: string; external: boolean };
  /** Things the student still has to do or show, e.g. a test. */
  gaps: string[];
  nextDeadline?: Deadline;
};

export type MatchResult = {
  matches: ProgrammeMatch[];
  excluded: { reason: string; count: number }[];
};

type Context = {
  answers: WizardAnswers | null;
  details: ProfileDetails;
  assessment?: AssessmentResult | null;
  /** ISO date. */
  today: string;
  t?: T;
  locale?: string;
};

/** How to show the teaching language; the record may not confirm it. */
export function teachingLanguage(programme: Programme, t: T = english, locale = "en") {
  const names = programme.language.split(" / ").map((l) => (locale === "bg" ? t(l).toLowerCase() : t(l))).join(" / ");
  return programme.record && programme.record.teachingLanguages.length === 0 ? t("{language} (not confirmed)", { language: names }) : names;
}

/** Languages a student can study in, given their wizard answers. */
function studyLanguages(answers: WizardAnswers, details: ProfileDetails) {
  const langs = new Set(["English"]);
  if (!answers.englishOnly) answers.otherLanguages.forEach((l) => langs.add(l));
  if (isBulgarian(details)) langs.add("Bulgarian");
  return [...langs];
}

const byDate = (a: Deadline, b: Deadline) => a.date.localeCompare(b.date);

export function earliestDeadline(programme: Programme, today?: string) {
  return programme.deadlines.filter((d) => !today || d.date >= today).sort(byDate)[0];
}

export function deadlineInfo(programme: Programme, today: string, t: T = english, locale = "en"): DeadlineInfo {
  const dates = programme.deadlines.filter((d) => d.kind === "application").sort(byDate);
  const next = dates.find((d) => d.date >= today);
  const deadline = next ?? dates.at(-1);
  if (!deadline) return { state: "none", later: [], text: t("We haven't found a confirmed application deadline for this intake.") };
  const date = formatDate(deadline.date, locale);
  const later = next ? dates.filter((d) => d.date > next.date) : [];
  const shared = { deadline, later, checkedAt: deadline.checkedAt };
  const rounds = later.length ? ` ${t("Later rounds: {dates}.", { dates: later.map((d) => formatDate(d.date, locale)).join(", ") })}` : "";
  if (!next) return { ...shared, state: "passed", text: t("The application deadline we found has passed: {date}.", { date }) };
  const days = daysBetween(today, deadline.date);
  if (days >= DEADLINE_RISK_DAYS) return { ...shared, state: "open", text: t("Apply by {date}.", { date }) + rounds };
  return {
    ...shared,
    state: "soon",
    text: (days === 0 ? t("The application deadline is today, {date}.", { date }) : days === 1 ? t("Only 1 day left: apply by {date}.", { date }) : t("Only {n} days left: apply by {date}.", { n: days, date })) + rounds,
  };
}

const academicTypes = new Set(["academic", "subject", "admission_test"]);
const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
/** Share of the compared requirements that appear met; null when none could be compared. */
const metShare = (rows: ComparisonRow[]) => mean(rows.flatMap((r) => (r.status === "appears_met" ? [1] : r.status === "appears_not_met" ? [0] : [])));

export function assessProgramme(programme: Programme, { answers, details, assessment, today, t = english, locale = "en" }: Context): ProgrammeMatch {
  const university = getUniversity(programme.universityId);
  const record = programme.record;
  const euCitizen = details.euCitizen ?? true;
  const reasons: string[] = [];
  // Every concern, and every gap in `student` or `source`, keeps a programme out of strong_fit.
  const concerns: string[] = [];
  const student: { text: string; href: string }[] = [];
  const source: string[] = [];
  const costCaveats: string[] = [];
  const gaps: string[] = [];
  const breakdown: DimensionResult[] = [];
  const rate = (dimension: Dimension, score: number | null, note: string) => breakdown.push({ dimension, weight: matchWeights[dimension], score, note });

  // --- Subject
  const fieldName = t(getField(programme.fieldId).label);
  const rank = assessment?.fields.indexOf(programme.fieldId) ?? -1;
  if (answers?.fields.length) {
    const chosen = answers.fields.includes(programme.fieldId);
    if (chosen) reasons.push(t("In your chosen field: {field}", { field: fieldName }));
    else concerns.push(t("{field} isn't one of the fields you chose.", { field: fieldName }));
    rate("subject", chosen ? 1 : 0, chosen ? t("You chose {field}.", { field: fieldName }) : t("You didn't choose {field}.", { field: fieldName }));
  } else if (assessment) {
    rate("subject", rank >= 0 ? 1 - Math.min(rank, 5) * 0.1 : 0.3, rank >= 0 ? t("{field} is among your Discover results.", { field: fieldName }) : t("{field} isn't among your Discover results.", { field: fieldName }));
  } else rate("subject", null, t("You haven't chosen a field yet."));
  if (rank >= 0 && rank < 5) reasons.push(t("Fits your Discover interest profile"));

  // --- Published requirements, one by one
  const average = details.averageGrade ?? answers?.averageGrade;
  const { rows } = compareWithProfile(programme, details, average, t);
  const relevant = rows.filter((r) => r.requirement.mandatory !== "optional" && r.requirement.type !== "document");
  const unmet = relevant.filter((r) => r.status === "appears_not_met");
  for (const r of relevant) {
    if (r.status === "appears_met") reasons.push(r.detail);
    if (r.status === "appears_not_met") concerns.push(r.detail);
    if (r.status === "requires_university_confirmation") {
      const requirement = t(r.requirement.summary);
      concerns.push(r.requirement.status === "unverified" ? t("We could not verify this: {what}", { what: requirement }) : ["academic", "subject", "language"].includes(r.requirement.type) ? t("Confirm with the university: {requirement}", { requirement }) : t("Also part of admission: {requirement}", { requirement }));
    }
    if (r.status === "unknown") {
      // A test you haven't sat yet is a step to take, not a gap in what we know about you.
      if (r.requirement.type === "admission_test") concerns.push(t("You still need to take: {test}", { test: r.label }));
      else student.push({ text: r.detail, href: r.href ?? "/profile" });
    }
    if (r.status === "unknown" || ["admission_test", "interview", "portfolio"].includes(r.requirement.type)) gaps.push(r.label);
  }

  const academicRows = relevant.filter((r) => academicTypes.has(r.requirement.type));
  const languageRows = relevant.filter((r) => r.requirement.type === "language");
  const sourced = (list: ComparisonRow[]) => list.some((r) => r.requirement.status === "sourced" && r.requirement.mandatory === "required");
  if (!record) source.push(t("We haven't verified this programme's requirements yet."));
  else {
    if (!sourced(academicRows)) source.push(t("We haven't found a published academic requirement."));
    if (!sourced(languageRows)) source.push(t("We haven't found a published language requirement."));
    if (record.teachingLanguages.length === 0) source.push(t("We couldn't confirm the teaching language."));
    if (record.activeForIntake === null) source.push(t("We couldn't confirm that the programme takes new students ({intake}).", { intake: record.intake }));
    if (record.confidence === "low" || record.confidence === "unknown") source.push(t("The sources we found are weak or incomplete."));
    if (isStaleRecord(record.checkedAt, today)) source.push(t("We last checked this programme more than three months ago."));
  }
  const academicScore = metShare(academicRows);
  rate(
    "academic",
    academicScore,
    academicScore === null ? t("Nothing we can compare yet.") : academicScore === 1 ? t("The points we could compare appear met.") : t("At least one point doesn't appear to be met."),
  );

  // --- Language
  const languageScore = metShare(languageRows);
  rate(
    "language",
    languageScore,
    languageScore === null ? t("Nothing we can compare yet.") : languageScore === 1 ? t("Your certificate reaches the published minimum.") : t("Your certificate is below the published minimum."),
  );
  // Without a comparable rule the level still matters: a student we know nothing about can't be called a fit.
  const taught = languagesIn(programme.language);
  if (!taught.some((l) => showsLanguage(l, details, t)) && !languageRows.some((r) => r.status === "unknown" || r.status === "appears_not_met"))
    student.push({ text: t("Your profile doesn't show your level of {language} yet. Add a certificate or a school grade.", { language: taught.map((l) => t(l)).join(t(" or ")) }), href: "/profile" });
  if (answers && !studyLanguages(answers, details).some((l) => programme.language.includes(l))) concerns.push(t("It's taught in a language you didn't choose."));

  // --- Budget
  const fee = tuitionFee(record);
  const tuition = tuitionFor(programme, euCitizen);
  const living = livingCost(university.city, university.country).monthly * MONTHS_PER_YEAR;
  const yearlyCost = tuition === null ? null : tuition + living;
  const budget = answers?.budgetEurPerYear || null;
  const ratio = yearlyCost === null || budget === null ? null : yearlyCost / budget;
  const tuitionIsMaximum = tuition !== null && Boolean(fee?.isMaximum);
  // A maximum fee can show that a programme is affordable, never that it isn't.
  const budgetFit: BudgetFit = ratio === null || (tuitionIsMaximum && ratio > 1) ? "unknown" : ratio <= 1 ? "within" : ratio <= 1.25 ? "stretch" : "over";
  const about = (n: number) => money(Math.round(n / 100) * 100, "EUR", locale);
  if (tuition === null) {
    source.push(euCitizen ? t("We haven't verified the tuition fee.") : t("We haven't verified the fee for non-EU citizens."));
    costCaveats.push(t("Tuition isn't included, because we haven't verified it."));
  } else {
    if (tuitionIsMaximum) costCaveats.push(t("The fee depends on family income. {amount} a year is the most you would pay in tuition, and it may be less.", { amount: money(tuition, "EUR", locale) }));
    if (fee?.currency && fee.currency !== "EUR")
      costCaveats.push(t("The fee is set in {currency}. We converted it at the rate of {date}.", { currency: fee.currency, date: formatDate(exchangeRates.date, locale) }));
    if (fee && !fee.academicYear) costCaveats.push(t("The source doesn't say which year the fee is for."));
    if (record && fee?.academicYear && fee.academicYear !== record.academicYear)
      costCaveats.push(t("The fee we found is for {year}. It may change for {intake}.", { year: fee.academicYear, intake: record.academicYear }));
    if (record?.fees.some((f) => f.kind !== "tuition" && f.amount && f.appliesToBulgarian !== false))
      costCaveats.push(t("The university also has other fees, listed on the programme page. They aren't in this total."));
    if (tuition === 0) reasons.push(t("No tuition fee for EU students"));
  }
  if (budgetFit === "unknown" && budget !== null && living > budget) concerns.push(t("Living costs alone are about {amount} a year, above your budget.", { amount: about(living) }));
  costCaveats.push(t("Living costs are our estimate for a careful student in {city}, not an official figure.", { city: t(university.city) }));
  if (budgetFit === "within") reasons.push(t("About {amount} a year with living costs, within your budget", { amount: about(yearlyCost!) }));
  if (budgetFit === "stretch") concerns.push(t("About {amount} a year with living costs, a little above your budget.", { amount: about(yearlyCost!) }));
  if (budgetFit === "over") concerns.push(t("About {amount} a year with living costs, above your budget unless you get funding.", { amount: about(yearlyCost!) }));
  rate(
    "budget",
    { within: 1, stretch: 0.5, over: 0, unknown: null }[budgetFit],
    { within: t("Within your budget."), stretch: t("A little above your budget."), over: t("Above your budget."), unknown: tuitionIsMaximum && budget !== null ? t("The fee depends on family income, so it may fit your budget.") : tuition === null ? t("We haven't verified the tuition fee.") : t("You haven't set a budget.") }[budgetFit],
  );

  // --- Place
  if (answers) {
    const chosen = answers.countries.length ? answers.countries.includes(university.country) : answers.regions.includes(university.region);
    if (!chosen) concerns.push(t("It's outside the places you chose."));
    rate("location", chosen ? 1 : 0, chosen ? t("In a place you chose.") : t("Outside the places you chose."));
  } else rate("location", null, t("You haven't chosen places yet."));

  // --- Start and deadline
  const deadline = deadlineInfo(programme, today, t, locale);
  const startYear = Number(programme.intake.match(/\d{4}/)?.[0]);
  const otherYear = Boolean(answers && startYear && startYear !== answers.intakeYear);
  if (otherYear) concerns.push(t("Our information is for a start in {year}, not {wanted}. Dates and rules may differ.", { year: startYear, wanted: answers!.intakeYear }));
  if (answers && programme.level !== answers.level) concerns.push(t("It's at a different study level from the one you chose."));
  if (deadline.state === "none") source.push(deadline.text);
  if (deadline.state === "soon" || deadline.state === "passed") concerns.unshift(deadline.text);
  if (deadline.checkedAt && isStaleDate(deadline.checkedAt, today)) source.push(t("We checked the deadline more than a month ago. Open the official page before you rely on it."));
  if (deadline.state === "open" || deadline.state === "soon") {
    if (programme.deadlines.some((d) => d.kind === "application" && d.date < today)) concerns.push(t("An earlier application date has already passed. Check which date is for you."));
    const exams = programme.deadlines.filter((d) => d.kind === "exam").sort(byDate);
    const exam = exams.find((d) => d.date >= today);
    const lastExam = exams.at(-1);
    if (!exam && lastExam) concerns.push(t("The last test date we found has passed: {label}, {date}.", { label: t(lastExam.label), date: formatDate(lastExam.date, locale) }));
    if (exam && daysBetween(today, exam.date) < DEADLINE_RISK_DAYS) concerns.push(t("A test date is close: {label}, {date}.", { label: t(exam.label), date: formatDate(exam.date, locale) }));
  }
  rate("deadline", { open: otherYear ? 0.5 : 1, soon: 0.3, passed: 0, none: null }[deadline.state], deadline.text);

  // --- Label: gates first, then what is missing. The score plays no part.
  const inactive = record?.activeForIntake === false;
  if (inactive) concerns.unshift(t("The university isn't taking new students on this programme for {intake}.", { intake: record!.intake }));
  const fit: FitLabel =
    inactive || unmet.length > 0
      ? "not_currently_matching"
      : deadline.state === "soon" || deadline.state === "passed"
        ? "deadline_risk"
        : student.length > 0
          ? "needs_information"
          : concerns.length > 0 || source.length > 0
            ? "possible_fit"
            : "strong_fit";
  if (record?.unresolvedQuestions.length) source.push(t("Open questions we noted on the programme page: {n}.", { n: record.unresolvedQuestions.length }));

  const known = breakdown.filter((d) => d.score !== null);
  const weight = known.reduce((s, d) => s + d.weight, 0);
  const score = weight ? Math.round((known.reduce((s, d) => s + d.weight * d.score!, 0) / weight) * 100) : null;

  const page = `/programmes/${programme.id}`;
  const official = record?.admissionsUrl ?? programme.sourceUrl;
  const nextAction =
    fit === "not_currently_matching"
      ? { label: t("See what doesn't match"), href: `${page}#compare`, external: false }
      : deadline.state === "passed"
        ? { label: t("Look for the next intake on the official page"), href: official, external: true }
        : deadline.state === "soon"
          ? { label: t("Open the programme and start applying"), href: page, external: false }
          : student.length > 0
            ? { label: t("Add what is missing to your profile"), href: student[0].href, external: false }
            : !record
              ? { label: t("Read the requirements on the official site"), href: official, external: true }
              : fit === "possible_fit"
                ? { label: t("See what to ask the university"), href: `${page}#unclear`, external: false }
                : { label: t("Open the programme and plan your application"), href: page, external: false };

  return {
    programme,
    university,
    fit,
    score,
    breakdown,
    reasons,
    concerns,
    missing: { student, source },
    costCaveats,
    tuition,
    tuitionIsMaximum,
    living,
    yearlyCost,
    budgetFit,
    deadline,
    links: { programme: programme.sourceUrl, admissions: record?.admissionsUrl ?? null },
    nextAction,
    gaps,
    nextDeadline: earliestDeadline(programme, today),
  };
}

/** Points earned out of all 100, so a programme we know more about comes before one we know little about. */
const knownPoints = (m: ProgrammeMatch, costFirst: boolean) =>
  m.breakdown.reduce((s, d) => s + (d.score ?? (d.dimension === "budget" && m.tuitionIsMaximum ? 1 : 0)) * d.weight * (costFirst && d.dimension === "budget" ? 2 : 1), 0);

export function matchProgrammes(
  answers: WizardAnswers,
  details: ProfileDetails,
  assessment: AssessmentResult | null | undefined,
  today: string,
  t: T = english,
  locale = "en",
): MatchResult {
  const languages = studyLanguages(answers, details);
  const excluded = new Map<string, number>();
  const exclude = (reason: string) => excluded.set(t(reason), (excluded.get(t(reason)) ?? 0) + 1);
  const matches: ProgrammeMatch[] = [];

  for (const programme of programmes) {
    const university = getUniversity(programme.universityId);
    if (programme.level !== answers.level) exclude("Different study level");
    else if (answers.countries.length > 0 ? !answers.countries.includes(university.country) : !answers.regions.includes(university.region)) exclude("Outside your chosen destinations");
    else if (answers.fields.length > 0 && !answers.fields.includes(programme.fieldId)) exclude("Different field");
    else if (!languages.some((l) => programme.language.includes(l))) exclude("Taught in a language you didn't choose");
    else {
      const match = assessProgramme(programme, { answers, details, assessment, today, t, locale });
      // Only a sourced fee can rule a programme out; an unknown one never does.
      if (match.budgetFit === "over" && !answers.willingToBorrow && answers.scholarship === "no") exclude("Above your budget");
      else matches.push(match);
    }
  }

  const costFirst = answers.priorities.includes("cost");
  const englishFirst = answers.priorities.includes("english");
  const place = (m: ProgrammeMatch) => fitLabels.indexOf(m.fit) + (m.fit === "deadline_risk" && m.deadline.state === "passed" ? 1.5 : 0);
  matches.sort(
    (a, b) =>
      place(a) - place(b) ||
      knownPoints(b, costFirst) - knownPoints(a, costFirst) ||
      (englishFirst ? Number(b.programme.language === "English") - Number(a.programme.language === "English") : 0) ||
      // Unknown costs go last, never first.
      (a.yearlyCost ?? Infinity) - (b.yearlyCost ?? Infinity) ||
      a.programme.name.localeCompare(b.programme.name),
  );
  return {
    matches,
    excluded: [...excluded].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count),
  };
}

/** Distinct requirements across a set of matches, e.g. tests to plan for. */
export function commonGaps(matches: ProgrammeMatch[]) {
  const counts = new Map<string, number>();
  for (const m of matches) for (const g of new Set(m.gaps)) counts.set(g, (counts.get(g) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).map(([gap, count]) => ({ gap, count }));
}

export type Balance = {
  counts: Record<FitLabel, number>;
  items: { programmeId: string; fit: FitLabel }[];
  advice: { key: string; tone: "ok" | "warn" };
};

/** The student's open choices, counted by fit label. Says what to do next, never how likely a place is. */
export function shortlistBalance(state: StudentState, today: string): Balance {
  const closed = new Set(state.applications.filter((a) => a.status === "rejected" || a.status === "withdrawn").map((a) => a.programmeId));
  const ids = [...new Set([...state.shortlist, ...state.applications.map((a) => a.programmeId)])].filter((id) => !closed.has(id));
  const items = ids.flatMap((id) => {
    const programme = getProgramme(id);
    if (!programme) return [];
    return [{ programmeId: id, fit: assessProgramme(programme, { answers: state.wizard, details: state.details, assessment: state.assessment, today }).fit }];
  });
  const counts: Balance["counts"] = { strong_fit: 0, possible_fit: 0, needs_information: 0, not_currently_matching: 0, deadline_risk: 0 };
  for (const i of items) counts[i.fit] += 1;

  const advice: Balance["advice"] =
    items.length === 0
      ? { key: "Shortlist a few programmes to see how they compare with your profile.", tone: "warn" }
      : counts.deadline_risk > 0
        ? { key: "Look at the deadlines first: at least one is close or has passed.", tone: "warn" }
        : counts.needs_information > 0
          ? { key: "Add the missing details to your profile, so we can compare more of your choices.", tone: "warn" }
          : counts.not_currently_matching === items.length
            ? { key: "None of your choices matches right now. Look at similar programmes or ask about other ways in.", tone: "warn" }
            : counts.strong_fit === 0
              ? { key: "Every choice still has something to confirm. Open one and see what to ask the university.", tone: "warn" }
              : { key: "At least one choice lines up with what is published. Keep others too: only the university decides.", tone: "ok" };
  return { counts, items, advice };
}
