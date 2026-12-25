// Preliminary comparison of a student's profile with each published
// requirement (instructions §5.1, §6.3). Requirements are compared one by one.
// The result is never an eligibility verdict: the university decides.

import { languageTestName } from "@/lib/catalog";
import type { RequirementRecord } from "@/lib/evidence";
import { homeCountry } from "@/lib/home-country";
import type { T } from "@/i18n/translate";
import type { LanguageTestId, ProfileDetails, Programme } from "@/lib/types";

export type ComparisonStatus = "appears_met" | "appears_not_met" | "unknown" | "requires_university_confirmation";

export type ComparisonRow = {
  requirement: RequirementRecord;
  status: ComparisonStatus;
  /** Short name, e.g. "Language test: IELTS Academic 6.5". */
  label: string;
  /** Why it has this status, in plain words. */
  detail: string;
  /** Where the student can add what is missing. */
  href?: string;
  source?: { url: string; checkedAt: string };
};

export type Comparison = {
  rows: ComparisonRow[];
  counts: Record<ComparisonStatus, number>;
  headline: { title: string; text: string };
};

export const comparisonLabels: Record<ComparisonStatus, string> = {
  appears_met: "Appears met",
  appears_not_met: "Appears not met",
  unknown: "We need a detail from you",
  requires_university_confirmation: "Ask the university",
};

export const english: T = (key, vars) => (vars ? key.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`)) : key);

type Part = { status: ComparisonStatus; detail: string; href?: string };

const testsByLanguage: Record<string, LanguageTestId[]> = {
  English: ["ielts", "toefl", "cambridge", "pte", "duolingo"],
  German: ["testdaf", "dsh", "goethe"],
  French: ["delf-dalf"],
  Spanish: ["dele"],
  Italian: ["cils"],
  Dutch: ["nt2"],
  Danish: [],
  Swedish: [],
  Czech: [],
  Finnish: [],
  Norwegian: [],
  Polish: [],
  Slovak: [],
  Slovenian: [],
  Croatian: [],
  Hungarian: [],
  Romanian: [],
  Greek: [],
  Portuguese: [],
  Lithuanian: [],
  Latvian: [],
  Estonian: [],
  Turkish: [],
  Korean: [],
  Japanese: [],
  Bulgarian: [],
};

export const languagesIn = (text: string) => Object.keys(testsByLanguage).filter((l) => text.includes(l));

export const isBulgarian = (details: ProfileDetails) => (details.nationality ?? homeCountry.nationality).toLowerCase().startsWith(homeCountry.nationalityPrefix);

/** Has the student shown anything about this language: a certificate, a school grade, or being Bulgarian? */
export function showsLanguage(language: string, details: ProfileDetails, t: T) {
  if (language === homeCountry.language && isBulgarian(details)) return true;
  return (
    details.languages.some((c) => testsByLanguage[language]?.includes(c.test)) ||
    details.grades.some((g) => g.grade >= homeCountry.gradeScale.pass && (same(g.subject, language) || same(g.subject, t(language)) || g.subject.toLowerCase().startsWith(`${language.toLowerCase()} `)))
  );
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const languageOptions = (tests: { test: string; min: number }[], t: T) =>
  tests.map((r) => `${languageTestName(r.test as LanguageTestId)} ${r.min}`).join(t(" or "));

function gradePart(min: number, summary: string, details: ProfileDetails, average: number | undefined, t: T): Part {
  const vars = { min: min.toFixed(2) };
  if (average === undefined) return { status: "unknown", detail: t("Add your average grade to compare it with the published minimum of {min}.", vars), href: "/profile" };
  if (details.schoolType === "ib" || details.schoolType === "foreign")
    return { status: "requires_university_confirmation", detail: t("The published minimum of {min} is for the Bulgarian diploma. Ask how your diploma is converted.", vars) };
  if (average >= min && details.schoolType === "vocational" && /general|academic|vocational/i.test(summary))
    return { status: "requires_university_confirmation", detail: t("Your average reaches {min}, but the university also looks at the type of diploma. Ask if a vocational diploma is accepted.", vars) };
  return average >= min
    ? { status: "appears_met", detail: t("Your average of {average} reaches the published minimum of {min}.", { ...vars, average: average.toFixed(2) }) }
    : { status: "appears_not_met", detail: t("Your average of {average} is below the published minimum of {min}.", { ...vars, average: average.toFixed(2) }) };
}

function subjectPart(subject: string, summary: string, details: ProfileDetails, t: T): Part {
  // Students may have typed the subject in their own language.
  const found = details.grades.find((g) => same(g.subject, subject) || same(g.subject, t(subject)));
  const vars = { subject: t(subject) };
  if (!found) return { status: "unknown", detail: t("{subject} isn't in your profile. Add it if you study it.", vars), href: "/profile" };
  if (found.grade < homeCountry.gradeScale.pass) return { status: "appears_not_met", detail: t("Your grade in {subject} is below a pass.", vars) };
  // The structured value only names the subject; a level, exam or grade in the rule itself can't be compared.
  return /\d|profil|level|exam|matura|grade|pass|year/i.test(summary)
    ? { status: "requires_university_confirmation", detail: t("You study {subject} (grade {grade}). The rule also asks for a certain level, exam or grade: check it with the university.", { ...vars, grade: found.grade }) }
    : { status: "appears_met", detail: t("You study {subject} (grade {grade}).", { ...vars, grade: found.grade }) };
}

/** TOEFL iBT moved from a 0–120 scale to 1–6, so the two can't be compared. */
const comparableScale = (test: string, score: number, min: number) => test !== "toefl" || score <= 6 === min <= 6;

function languagePart(tests: { test: string; min: number; components?: string }[], details: ProfileDetails, t: T): Part {
  const options = languageOptions(tests, t);
  const pairs = tests.flatMap((r) => details.languages.filter((c) => c.test === r.test).map((c) => ({ r, c })));
  if (pairs.length === 0) return { status: "unknown", detail: t("You need {options}. Add your certificate when you have it.", { options }), href: "/profile" };

  const comparable = pairs.filter(({ r, c }) => comparableScale(r.test, c.score, r.min));
  const reached = comparable.filter(({ r, c }) => c.score >= r.min);
  const extra = (r: { components?: string }) => (r.components && !/^no subscores?/i.test(r.components) ? r.components : undefined);
  const met = reached.find(({ r }) => !extra(r)) ?? reached[0];
  if (met) {
    const vars = { test: languageTestName(met.r.test as LanguageTestId), score: met.c.score, min: met.r.min };
    return extra(met.r)
      ? {
          status: "requires_university_confirmation",
          detail: t("Your overall {test} score of {score} reaches {min}. The university adds: {components}. Check this on your certificate.", { ...vars, components: extra(met.r)! }),
        }
      : { status: "appears_met", detail: t("Your {test} score of {score} reaches the published minimum of {min}.", vars) };
  }
  if (comparable.length < pairs.length)
    return { status: "requires_university_confirmation", detail: t("Your score and the published minimum use different scales. Ask the university how they convert it.") };
  const { r, c } = comparable[0];
  return {
    status: "appears_not_met",
    detail: t("Your {test} score of {score} is below the published minimum of {min}. You may be able to take the test again.", { test: languageTestName(r.test as LanguageTestId), score: c.score, min: r.min }),
    href: "/tests",
  };
}

/** A language rule without comparable scores (e.g. "German C1") is still a gate: unknown until the student shows the language. */
function statedLanguagePart(summary: string, teachingLanguage: string, details: ProfileDetails, t: T): Part {
  // "A Bulgarian diploma" and "no Italian certificate" name a language the rule doesn't ask for.
  const named = languagesIn(summary.replace(/\bBulgarian diploma|\bno \w+ certificate/g, ""));
  const languages = named.length ? named : languagesIn(teachingLanguage);
  const vars = { language: languages.map((l) => t(l)).join(t(" or ")) };
  if (languages.length === 0) return { status: "requires_university_confirmation", detail: t("Ask the university how to prove your language level.") };
  return languages.some((l) => showsLanguage(l, details, t))
    ? { status: "requires_university_confirmation", detail: t("Your profile shows some {language}. Check that the level and the proof are what the university asks for.", vars) }
    : { status: "unknown", detail: t("Your profile doesn't show your level of {language} yet. Add a certificate or a school grade.", vars), href: "/profile" };
}

function testPart(test: string, details: ProfileDetails, t: T): Part {
  const record = details.tests.find((r) => r.status === "taken" && r.test.trim() && test.toLowerCase().includes(r.test.trim().toLowerCase()));
  return record
    ? { status: "requires_university_confirmation", detail: t("You've taken this test. Only the university can say how it counts your result.") }
    : { status: "unknown", detail: t("Your profile has no result for this test yet."), href: "/tests" };
}

const order: ComparisonStatus[] = ["appears_not_met", "requires_university_confirmation", "unknown", "appears_met"];

function labelFor(r: RequirementRecord, t: T) {
  const v = r.value;
  if (v?.languageTests?.length) return t("Language test: {options}", { options: languageOptions(v.languageTests, t) });
  if (r.type === "subject" && v?.subjects?.length) return t("School subject: {subject}", { subject: v.subjects.map((s) => t(s)).join(", ") });
  if (r.type === "admission_test" && v?.admissionTest) return t("Admission test: {test}", { test: t(v.admissionTest) });
  return t(requirementTypeLabels[r.type]);
}

export const requirementTypeLabels: Record<RequirementRecord["type"], string> = {
  academic: "School results",
  subject: "School subjects",
  language: "Language level",
  admission_test: "Admission test",
  selection: "Selection",
  interview: "Interview",
  portfolio: "Portfolio",
  document: "Document",
  other: "Other requirement",
};

export function compareRequirement(r: RequirementRecord, details: ProfileDetails, average: number | undefined, t: T = english, teachingLanguage = ""): ComparisonRow {
  const first = r.evidence[0];
  const base = { requirement: r, label: labelFor(r, t), source: first && { url: first.url, checkedAt: first.checkedAt } };
  const confirm = (detail: string): ComparisonRow => ({ ...base, status: "requires_university_confirmation", detail });

  if (r.status === "conflicting") return confirm(t("Official pages say different things about this. Ask the admissions office which one is right."));
  if (r.status === "unverified") return confirm(t("We could not verify this requirement. Ask the admissions office."));
  if (r.mandatory === "conditional")
    return confirm(r.condition ? t("Only applies in some cases: {condition}", { condition: t(r.condition) }) : t("Only applies in some cases. Ask if it applies to you."));
  if (r.type === "document") return confirm(t("This is a document to prepare, so there is nothing to compare."));

  const parts: Part[] = [];
  const v = r.value;
  if (v?.minGradeBg !== undefined) parts.push(gradePart(v.minGradeBg, r.summary, details, average, t));
  for (const s of v?.subjects ?? []) parts.push(subjectPart(s, r.summary, details, t));
  if (v?.languageTests?.length) parts.push(languagePart(v.languageTests, details, t));
  else if (r.type === "language") parts.push(statedLanguagePart(r.summary, teachingLanguage, details, t));
  if (v?.admissionTest) parts.push(testPart(v.admissionTest, details, t));
  if (parts.length === 0 && ["selection", "interview", "portfolio"].includes(r.type)) return confirm(t("The university judges this part itself during admission."));
  if (parts.length === 0) return confirm(t("Your profile can't answer this one. Read the rule and ask the university if anything is unclear."));

  const status = order.find((s) => parts.some((p) => p.status === s))!;
  // The records are researched for Bulgarian (EU) applicants, so nobody else can be told a rule looks met or unmet.
  if (details.euCitizen === false && (status === "appears_met" || status === "appears_not_met"))
    return confirm(t("We checked this rule for Bulgarian (EU) applicants. Ask which rule applies to you."));
  return { ...base, status, detail: [...new Set(parts.map((p) => p.detail))].join(" "), href: parts.find((p) => p.status === status && p.href)?.href };
}

export function compareWithProfile(programme: Programme, details: ProfileDetails, average = details.averageGrade, t: T = english): Comparison {
  const rows = (programme.record?.requirements ?? []).map((r) => compareRequirement(r, details, average, t, programme.language));
  const counts: Comparison["counts"] = { appears_met: 0, appears_not_met: 0, unknown: 0, requires_university_confirmation: 0 };
  for (const r of rows) counts[r.status] += 1;

  // Documents and optional items don't change the headline.
  const main = rows.filter((r) => r.requirement.mandatory !== "optional" && r.requirement.type !== "document");
  const has = (s: ComparisonStatus) => main.some((r) => r.status === s);
  const headline =
    main.length === 0
      ? { title: "We can't compare this yet", text: "We haven't found published requirements to compare with your profile." }
      : has("appears_not_met")
        ? { title: "At least one published requirement doesn't appear to be met", text: "See which one below, then ask the university if there is another way in." }
        : has("unknown")
          ? { title: "We need a few details from you", text: "Add what is missing to your profile and the comparison updates." }
          : has("appears_met")
            ? has("requires_university_confirmation")
              ? { title: "What we can compare appears to match", text: "Some points still need an answer from the university." }
              : { title: "Your profile appears to match the published requirements", text: "The university still checks everything and makes the decision." }
            : { title: "Only the university can confirm these points", text: "The published rules can't be compared with your profile automatically." };
  return { rows, counts, headline };
}
