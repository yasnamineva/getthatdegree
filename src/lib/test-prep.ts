// Test Prep (M8): language and admission tests, what the student's shortlist
// requires, and an indicative study plan. Fees, formats and policies change
// often, so every record is "needs-review": confirm on the official site.

import { getProgramme, getUniversity, programmes } from "@/lib/catalog";
import type { StudentState } from "@/lib/student-state";
import type { Deadline, LanguageCertificate, LanguageTestId, Programme, VerificationStatus } from "@/lib/types";

export type TestKind = "english" | "language" | "admission";

export type PrepTest = {
  id: string;
  /** Set for language tests so catalogue requirements can be matched. */
  languageTestId?: LanguageTestId;
  name: string;
  short: string;
  kind: TestKind;
  /** Language tested, for language tests. */
  language?: string;
  measures: string;
  format: string;
  duration: string;
  scale: string;
  /** Approximate fee in EUR; currency conversions are rounded. */
  costEur: number;
  costNote?: string;
  validity: string;
  /** Typical days from test to results, used for "take by" dates. */
  resultsDays: number;
  resultsNote: string;
  inBulgaria: string;
  /** Typical days to book ahead, used for "register by" dates. */
  bookAheadDays: number;
  usedFor: string;
  officialUrl: string;
  /** Matches the test inside free-text admission requirements. */
  match?: RegExp;
  /** Score model for the planner: scale bounds and indicative gain per week of focused study. */
  planner?: { min: number; max: number; step: number; gainPerWeek: number };
  lastVerified: string;
  status: VerificationStatus;
};

const reviewed = { lastVerified: "2026-10-30", status: "needs-review" as const };

export const prepTests: PrepTest[] = [
  // --- English ---------------------------------------------------------------
  {
    id: "ielts",
    languageTestId: "ielts",
    name: "IELTS Academic",
    short: "IELTS",
    kind: "english",
    language: "English",
    measures: "Listening, reading, writing and speaking for academic study.",
    format: "Paper or computer at a test centre; speaking face to face with an examiner.",
    duration: "About 2 h 45 min",
    scale: "Band 0–9 in 0.5 steps, overall and per skill",
    costEur: 260,
    costNote: "Set in BGN by the test centre",
    validity: "Universities usually accept results up to 2 years old",
    resultsDays: 13,
    resultsNote: "3–5 days on computer, about 13 days on paper",
    inBulgaria: "British Council and IDP test centres in Sofia and other large cities; frequent dates.",
    bookAheadDays: 35,
    usedFor: "Accepted by almost every university teaching in English, and required for UK student visas (UKVI version).",
    officialUrl: "https://www.ielts.org",
    planner: { min: 4, max: 9, step: 0.5, gainPerWeek: 0.08 },
    ...reviewed,
  },
  {
    id: "toefl",
    languageTestId: "toefl",
    name: "TOEFL iBT",
    short: "TOEFL",
    kind: "english",
    language: "English",
    measures: "Academic reading, listening, speaking and writing.",
    format: "Computer-based at a test centre or at home (Home Edition).",
    duration: "About 2 hours",
    scale: "0–120 total; ETS also introduced a 1–6 band scale in 2026, so check which score a university asks for",
    costEur: 230,
    costNote: "Set in USD",
    validity: "Scores are reportable for 2 years",
    resultsDays: 8,
    resultsNote: "Usually within about a week",
    inBulgaria: "Authorised test centres in Sofia, or at home via the Home Edition.",
    bookAheadDays: 30,
    usedFor: "Widely accepted, especially by US and Canadian universities.",
    officialUrl: "https://www.ets.org/toefl",
    planner: { min: 40, max: 120, step: 1, gainPerWeek: 1.5 },
    ...reviewed,
  },
  {
    id: "cambridge",
    languageTestId: "cambridge",
    name: "Cambridge C1 Advanced / C2 Proficiency",
    short: "Cambridge",
    kind: "english",
    language: "English",
    measures: "Reading and use of English, writing, listening and speaking at C1 or C2 level.",
    format: "Paper or computer at an authorised exam centre.",
    duration: "About 4 hours (speaking may be on a different day)",
    scale: "Cambridge English Scale; C1 Advanced reports 160–210, a pass at C1 starts at 180",
    costEur: 230,
    costNote: "Varies by exam centre",
    validity: "The certificate never expires, but many universities want it from the last 2–3 years",
    resultsDays: 21,
    resultsNote: "About 2–3 weeks on computer, longer on paper",
    inBulgaria: "Authorised Cambridge English exam centres in several Bulgarian cities; fewer dates than IELTS.",
    bookAheadDays: 45,
    usedFor: "Accepted by most UK and many European universities; popular with Bulgarian English-language schools.",
    officialUrl: "https://www.cambridgeenglish.org",
    planner: { min: 140, max: 230, step: 1, gainPerWeek: 1.2 },
    ...reviewed,
  },
  {
    id: "pte",
    languageTestId: "pte",
    name: "PTE Academic",
    short: "PTE",
    kind: "english",
    language: "English",
    measures: "Integrated academic English skills, scored by computer.",
    format: "Computer-based at a Pearson test centre.",
    duration: "About 2 hours",
    scale: "10–90",
    costEur: 210,
    validity: "Results are valid for 2 years",
    resultsDays: 3,
    resultsNote: "Typically within 2 days",
    inBulgaria: "Pearson test centre in Sofia; check availability on the official site.",
    bookAheadDays: 21,
    usedFor: "Accepted by many UK, Australian and European universities; check each programme.",
    officialUrl: "https://www.pearsonpte.com",
    planner: { min: 30, max: 90, step: 1, gainPerWeek: 1.2 },
    ...reviewed,
  },
  {
    id: "duolingo",
    languageTestId: "duolingo",
    name: "Duolingo English Test",
    short: "Duolingo",
    kind: "english",
    language: "English",
    measures: "Adaptive test of reading, writing, listening and speaking.",
    format: "Online at home, on your own computer, any day.",
    duration: "About 1 hour",
    scale: "10–160",
    costEur: 65,
    costNote: "Set in USD",
    validity: "Results are valid for 2 years",
    resultsDays: 2,
    resultsNote: "Usually within 2 days",
    inBulgaria: "Online from home; no test centre needed.",
    bookAheadDays: 3,
    usedFor: "Accepted by many US universities and a growing number in Europe, but not everywhere. Check before you rely on it.",
    officialUrl: "https://englishtest.duolingo.com",
    planner: { min: 60, max: 160, step: 5, gainPerWeek: 2.5 },
    ...reviewed,
  },
  // --- Other languages -------------------------------------------------------
  {
    id: "testdaf",
    languageTestId: "testdaf",
    name: "TestDaF",
    short: "TestDaF",
    kind: "language",
    language: "German",
    measures: "German for university study: reading, listening, writing and speaking.",
    format: "Digital or paper at a licensed test centre.",
    duration: "About 3 hours",
    scale: "TDN 3, 4 or 5 per section; most universities ask for TDN 4 in all four",
    costEur: 215,
    costNote: "Fee set per country; check the official site",
    validity: "Does not expire",
    resultsDays: 35,
    resultsNote: "About 4–6 weeks",
    inBulgaria: "Licensed test centres in Bulgaria; find dates on the official TestDaF site.",
    bookAheadDays: 45,
    usedFor: "Proof of German for admission to German universities.",
    officialUrl: "https://www.testdaf.de",
    ...reviewed,
  },
  {
    id: "dsh",
    languageTestId: "dsh",
    name: "DSH",
    short: "DSH",
    kind: "language",
    language: "German",
    measures: "German for university admission, set by each German university.",
    format: "Written and oral exam at a German university.",
    duration: "Written part about 4 hours, plus an oral exam",
    scale: "DSH-1, DSH-2 or DSH-3; most degree programmes ask for DSH-2",
    costEur: 150,
    costNote: "Set by the university; some charge nothing",
    validity: "Generally does not expire",
    resultsDays: 14,
    resultsNote: "Set by the university",
    inBulgaria: "Not offered in Bulgaria; taken in Germany, usually just before the semester.",
    bookAheadDays: 60,
    usedFor: "Alternative to TestDaF, often after a preparatory course in Germany.",
    officialUrl: "https://www.daad.de",
    ...reviewed,
  },
  {
    id: "goethe",
    languageTestId: "goethe",
    name: "Goethe-Zertifikat C1 / C2",
    short: "Goethe",
    kind: "language",
    language: "German",
    measures: "General German at C1 or C2 level.",
    format: "Modular exam at a Goethe-Institut or partner centre.",
    duration: "About 4 hours for all modules",
    scale: "Pass with points per module",
    costEur: 230,
    costNote: "Per full exam; modules can be booked separately",
    validity: "Does not expire",
    resultsDays: 28,
    resultsNote: "About 4 weeks",
    inBulgaria: "Goethe-Institut Bulgarien in Sofia.",
    bookAheadDays: 45,
    usedFor: "Accepted by many German universities (C2 almost everywhere, C1 at some).",
    officialUrl: "https://www.goethe.de/bulgarien",
    ...reviewed,
  },
  {
    id: "delf-dalf",
    languageTestId: "delf-dalf",
    name: "DELF / DALF",
    short: "DELF/DALF",
    kind: "language",
    language: "French",
    measures: "French from A1 to C2; DELF B2 or DALF C1 is usual for university.",
    format: "Written and oral exams at an official centre.",
    duration: "About 3–4 hours at B2/C1",
    scale: "0–100, pass from 50 with at least 5/25 per skill",
    costEur: 160,
    validity: "Diplomas do not expire",
    resultsDays: 45,
    resultsNote: "About 4–8 weeks",
    inBulgaria: "Institut français de Bulgarie and partner centres.",
    bookAheadDays: 60,
    usedFor: "Proof of French for universities in France, Belgium and Switzerland.",
    officialUrl: "https://www.france-education-international.fr",
    ...reviewed,
  },
  {
    id: "dele",
    languageTestId: "dele",
    name: "DELE",
    short: "DELE",
    kind: "language",
    language: "Spanish",
    measures: "Spanish from A1 to C2; B2 is common for degree programmes.",
    format: "Written and oral exams on fixed dates.",
    duration: "About 4 hours at B2",
    scale: "Pass / fail per level",
    costEur: 180,
    validity: "Does not expire",
    resultsDays: 90,
    resultsNote: "Around 3 months",
    inBulgaria: "Instituto Cervantes in Sofia, on a few fixed dates a year.",
    bookAheadDays: 60,
    usedFor: "Proof of Spanish for Spanish-taught degrees.",
    officialUrl: "https://examenes.cervantes.es",
    ...reviewed,
  },
  {
    id: "cils",
    languageTestId: "cils",
    name: "CILS / CELI",
    short: "CILS/CELI",
    kind: "language",
    language: "Italian",
    measures: "Italian proficiency; B2 is common for Italian-taught degrees.",
    format: "Written and oral exams on fixed dates.",
    duration: "About 4 hours at B2",
    scale: "Pass / fail per level",
    costEur: 130,
    costNote: "Check the official site",
    validity: "Does not expire",
    resultsDays: 75,
    resultsNote: "About 2–3 months",
    inBulgaria: "Through the Italian Cultural Institute in Sofia on scheduled sessions; check availability.",
    bookAheadDays: 60,
    usedFor: "Proof of Italian for Italian-taught degrees.",
    officialUrl: "https://cils.unistrasi.it",
    ...reviewed,
  },
  {
    id: "nt2",
    languageTestId: "nt2",
    name: "Staatsexamen NT2 (Programme II)",
    short: "NT2",
    kind: "language",
    language: "Dutch",
    measures: "Dutch at B2 for higher education: four separate exams.",
    format: "Computer and paper exams, one per skill.",
    duration: "Four exams, booked separately",
    scale: "Pass / fail per exam",
    costEur: 200,
    costNote: "Per-exam fees; check the official site",
    validity: "Does not expire",
    resultsDays: 35,
    resultsNote: "Several weeks",
    inBulgaria: "Mostly taken in the Netherlands; check the official site for options abroad.",
    bookAheadDays: 60,
    usedFor: "Proof of Dutch for Dutch-taught degrees in the Netherlands.",
    officialUrl: "https://www.staatsexamensnt2.nl",
    ...reviewed,
  },
  // --- Admission tests -------------------------------------------------------
  {
    id: "sat",
    name: "SAT",
    short: "SAT",
    kind: "admission",
    measures: "Reading, writing and maths for US college admission.",
    format: "Digital and adaptive, at a test centre.",
    duration: "About 2 h 15 min",
    scale: "400–1600",
    costEur: 100,
    costNote: "Includes the international fee; set in USD",
    validity: "Universities generally accept scores up to 5 years old",
    resultsDays: 14,
    resultsNote: "Usually within about 2 weeks",
    inBulgaria: "College Board test centres in Bulgaria, often at international schools; dates fill up early.",
    bookAheadDays: 35,
    usedFor: "US admissions (test policies vary: required, optional or blind), and some European universities as an alternative to an entrance exam.",
    officialUrl: "https://satsuite.collegeboard.org/sat",
    match: /\bSAT\b/,
    planner: { min: 800, max: 1600, step: 10, gainPerWeek: 12 },
    ...reviewed,
  },
  {
    id: "act",
    name: "ACT",
    short: "ACT",
    kind: "admission",
    measures: "English, maths and reading; science is now optional.",
    format: "Computer-based internationally.",
    duration: "About 2 hours without science",
    scale: "1–36 composite",
    costEur: 190,
    costNote: "International pricing; set in USD",
    validity: "Generally accepted up to 5 years",
    resultsDays: 14,
    resultsNote: "Usually about 2 weeks",
    inBulgaria: "Limited test centres; check the official site for Bulgaria.",
    bookAheadDays: 35,
    usedFor: "US admissions, interchangeable with the SAT.",
    officialUrl: "https://www.act.org",
    match: /\bACT\b/,
    planner: { min: 12, max: 36, step: 1, gainPerWeek: 0.35 },
    ...reviewed,
  },
  {
    id: "ucat",
    name: "UCAT",
    short: "UCAT",
    kind: "admission",
    measures: "Verbal reasoning, decision making, quantitative reasoning and situational judgement.",
    format: "Computer-based at a Pearson VUE centre.",
    duration: "About 2 hours",
    scale: "Three sections scored 300–900 (total 900–2700) plus a situational judgement band 1–4",
    costEur: 135,
    costNote: "International fee; set in GBP",
    validity: "Only for the admissions cycle in which you take it",
    resultsDays: 1,
    resultsNote: "Available within a day",
    inBulgaria: "Pearson VUE test centre in Sofia; summer testing window before UCAS medicine applications.",
    bookAheadDays: 30,
    usedFor: "Medicine and dentistry at most UK universities.",
    officialUrl: "https://www.ucat.ac.uk",
    match: /\bUCAT\b/,
    planner: { min: 1500, max: 2700, step: 10, gainPerWeek: 35 },
    ...reviewed,
  },
  {
    id: "lnat",
    name: "LNAT",
    short: "LNAT",
    kind: "admission",
    measures: "Verbal reasoning (multiple choice) and an argumentative essay.",
    format: "Computer-based at a Pearson VUE centre.",
    duration: "2 h 15 min",
    scale: "Multiple-choice score 0–42; the essay is read by universities",
    costEur: 140,
    costNote: "International fee; set in GBP",
    validity: "Only for one admissions cycle",
    resultsDays: 14,
    resultsNote: "Sent to universities; candidates get the score later",
    inBulgaria: "Pearson VUE test centre in Sofia.",
    bookAheadDays: 30,
    usedFor: "Law at Oxford, Cambridge and several other UK universities. Oxford's earlier deadline applies.",
    officialUrl: "https://lnat.ac.uk",
    match: /\bLNAT\b/,
    ...reviewed,
  },
  {
    id: "tmua",
    name: "TMUA",
    short: "TMUA",
    kind: "admission",
    measures: "Mathematical thinking and reasoning.",
    format: "Computer-based at a Pearson VUE centre (UAT-UK).",
    duration: "Two papers of 75 minutes",
    scale: "1.0–9.0",
    costEur: 150,
    costNote: "Check the official site for the current fee",
    validity: "Only for one admissions cycle",
    resultsDays: 30,
    resultsNote: "Released to candidates several weeks later",
    inBulgaria: "Pearson VUE test centre in Sofia; sittings in October and January.",
    bookAheadDays: 35,
    usedFor: "Maths, computer science and economics at Cambridge, Imperial, LSE, Warwick and others. Check which courses this cycle.",
    officialUrl: "https://www.uat-uk.ac.uk",
    match: /\bTMUA\b/,
    ...reviewed,
  },
  {
    id: "esat",
    name: "ESAT",
    short: "ESAT",
    kind: "admission",
    measures: "Maths, physics, chemistry and biology modules for science and engineering.",
    format: "Computer-based at a Pearson VUE centre (UAT-UK).",
    duration: "Modules of 40 minutes each",
    scale: "1.0–9.0 per module",
    costEur: 150,
    costNote: "Check the official site for the current fee",
    validity: "Only for one admissions cycle",
    resultsDays: 30,
    resultsNote: "Released to candidates several weeks later",
    inBulgaria: "Pearson VUE test centre in Sofia; sittings in October and January.",
    bookAheadDays: 35,
    usedFor: "Engineering and natural sciences at Cambridge and Imperial (replaced ENGAA and NSAA). Check which courses this cycle.",
    officialUrl: "https://www.uat-uk.ac.uk",
    match: /\bESAT\b/,
    ...reviewed,
  },
  {
    id: "tsa",
    name: "TSA",
    short: "TSA",
    kind: "admission",
    measures: "Problem solving and critical thinking, with an essay at some universities.",
    format: "Computer-based at a test centre.",
    duration: "About 90 minutes, plus an essay where required",
    scale: "Scaled score; check the official site",
    costEur: 0,
    costNote: "Fees and the delivery partner have changed in recent cycles; check the official site",
    validity: "Only for one admissions cycle",
    resultsDays: 30,
    resultsNote: "Released after the admissions cycle in some cases",
    inBulgaria: "Usually at an authorised test centre in Sofia; check the official site.",
    bookAheadDays: 35,
    usedFor: "Some Oxford courses (for example PPE and economics). Oxford's admissions tests changed recently: check the official site.",
    officialUrl: "https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/guide/admissions-tests",
    match: /\bTSA\b/,
    ...reviewed,
  },
  {
    id: "imat",
    name: "IMAT",
    short: "IMAT",
    kind: "admission",
    measures: "Logic, biology, chemistry, physics and maths.",
    format: "Paper or computer, once a year.",
    duration: "About 100 minutes",
    scale: "Points with negative marking for wrong answers",
    costEur: 150,
    costNote: "Check the official site",
    validity: "Only for that year's admissions",
    resultsDays: 14,
    resultsNote: "Anonymous results within a couple of weeks",
    inBulgaria: "Has been offered at centres abroad in some years; check the official site.",
    bookAheadDays: 45,
    usedFor: "English-taught medicine at Italian public universities. Italy reformed medical admissions in 2025, so confirm the current procedure.",
    officialUrl: "https://www.universitaly.it",
    match: /\bIMAT\b/,
    ...reviewed,
  },
  {
    id: "tolc",
    name: "TOLC (CISIA)",
    short: "TOLC",
    kind: "admission",
    measures: "Subject tests by field: TOLC-I engineering, TOLC-E economics, and others.",
    format: "Online at home (TOLC@CASA) or at an Italian university.",
    duration: "About 2 hours",
    scale: "Points per section; English section separate",
    costEur: 35,
    validity: "Usually for the same calendar year; rules vary by university",
    resultsDays: 1,
    resultsNote: "Immediately after the test",
    inBulgaria: "Online from home under remote proctoring.",
    bookAheadDays: 14,
    usedFor: "Admission to many Italian degree programmes; some accept the SAT instead.",
    officialUrl: "https://www.cisiaonline.it",
    match: /\bTOLC/,
    ...reviewed,
  },
  {
    id: "gre",
    name: "GRE General Test",
    short: "GRE",
    kind: "admission",
    measures: "Verbal reasoning, quantitative reasoning and analytical writing.",
    format: "Computer-based at a test centre or at home.",
    duration: "About 2 hours",
    scale: "130–170 per section (260–340 total), writing 0–6",
    costEur: 205,
    costNote: "Set in USD",
    validity: "Scores are reportable for 5 years",
    resultsDays: 10,
    resultsNote: "About 8–10 days",
    inBulgaria: "Test centre in Sofia, or at home.",
    bookAheadDays: 30,
    usedFor: "Master's and PhD programmes, especially in the US; some business schools accept it instead of the GMAT.",
    officialUrl: "https://www.ets.org/gre",
    match: /\bGRE\b/,
    planner: { min: 260, max: 340, step: 1, gainPerWeek: 1 },
    ...reviewed,
  },
  {
    id: "gmat",
    name: "GMAT Focus Edition",
    short: "GMAT",
    kind: "admission",
    measures: "Quantitative reasoning, verbal reasoning and data insights.",
    format: "Computer-based at a test centre or online.",
    duration: "About 2 h 15 min",
    scale: "205–805",
    costEur: 260,
    costNote: "Set in USD; online costs more",
    validity: "Scores are valid for 5 years",
    resultsDays: 5,
    resultsNote: "Unofficial score at once, official within a few days",
    inBulgaria: "Pearson VUE test centre in Sofia, or online.",
    bookAheadDays: 30,
    usedFor: "Business school master's and MBA programmes.",
    officialUrl: "https://www.mba.com",
    match: /\bGMAT\b/,
    planner: { min: 405, max: 805, step: 10, gainPerWeek: 8 },
    ...reviewed,
  },
];

const byId = new Map(prepTests.map((t) => [t.id, t]));

export function getPrepTest(id: string) {
  return byId.get(id);
}

export const kindLabels: Record<TestKind, string> = {
  english: "English",
  language: "Other languages",
  admission: "Admission tests",
};

/** Catalogue programmes that list this test as a requirement or an option. */
export function programmesAccepting(test: PrepTest) {
  return programmes.filter((p) =>
    test.languageTestId
      ? p.entry?.languageTests?.some((r) => r.test === test.languageTestId)
      : p.entry?.admissionTests?.some((a) => test.match?.test(a)),
  );
}

// ---------------------------------------------------------------------------
// Requirements from the student's shortlist and applications.

export type ProgrammeDeadline = { programme: Programme; deadline: Deadline };

export type LanguageRequirement = {
  test: PrepTest;
  /** Highest minimum among the programmes this test covers. */
  target: number;
  programmes: Programme[];
  met: boolean;
  certificate?: LanguageCertificate;
  deadline?: ProgrammeDeadline;
  /** Our suggestion, so results arrive before the confirmed deadline. */
  takeBy?: string;
  registerBy?: string;
};

export type AdmissionRequirement = {
  programme: Programme;
  text: string;
  /** Library tests that satisfy this requirement (alternatives). */
  options: PrepTest[];
  met: boolean;
  deadline?: Deadline;
  takeBy?: string;
};

export type Requirements = {
  programmeCount: number;
  language: LanguageRequirement[];
  admission: AdmissionRequirement[];
  /** Programmes whose language requirement we haven't confirmed yet. */
  noLanguage: Programme[];
};

const BUFFER_DAYS = 14;

function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function applicationDeadline(p: Programme, today?: string) {
  return p.deadlines
    .filter((d) => d.kind === "application" && (!today || d.date >= today))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
}

function earliest(list: Programme[], today?: string): ProgrammeDeadline | undefined {
  return list
    .map((programme) => ({ programme, deadline: applicationDeadline(programme, today) }))
    .filter((x): x is ProgrammeDeadline => x.deadline !== undefined)
    .sort((a, b) => a.deadline.date.localeCompare(b.deadline.date))[0];
}

function datesFor(test: PrepTest, deadline?: string) {
  if (!deadline) return {};
  const takeBy = addDays(deadline, -(test.resultsDays + BUFFER_DAYS));
  return { takeBy, registerBy: addDays(takeBy, -test.bookAheadDays) };
}

function bestCertificate(state: StudentState, testId: LanguageTestId) {
  return state.details.languages.filter((c) => c.test === testId).sort((a, b) => b.score - a.score)[0];
}

export function studentProgrammes(state: StudentState) {
  const ids = [...new Set([...state.applications.map((a) => a.programmeId), ...state.shortlist])];
  return ids.map((id) => getProgramme(id)).filter((p): p is Programme => p !== undefined);
}

export function requiredTests(state: StudentState, today?: string): Requirements {
  const list = studentProgrammes(state);
  const withLanguage = list.filter((p) => p.entry?.languageTests?.length);
  const language: LanguageRequirement[] = [];

  // 1. Certificates the student already holds that satisfy some programmes.
  let remaining = withLanguage;
  for (const cert of state.details.languages) {
    const test = prepTests.find((t) => t.languageTestId === cert.test);
    if (!test || language.some((r) => r.test.id === test.id)) continue;
    const covered = remaining.filter((p) => p.entry!.languageTests!.some((r) => r.test === cert.test && cert.score >= r.min));
    if (covered.length === 0) continue;
    const best = bestCertificate(state, cert.test)!;
    language.push({
      test,
      target: Math.max(...covered.map((p) => p.entry!.languageTests!.find((r) => r.test === cert.test)!.min)),
      programmes: covered,
      met: true,
      certificate: best,
      deadline: earliest(covered, today),
    });
    remaining = remaining.filter((p) => !covered.includes(p));
  }

  // 2. Greedy cover of the rest: most programmes per euro first.
  while (remaining.length > 0) {
    let pick: { test: PrepTest; covered: Programme[] } | undefined;
    for (const test of prepTests.filter((t) => t.languageTestId)) {
      const covered = remaining.filter((p) => p.entry!.languageTests!.some((r) => r.test === test.languageTestId));
      if (covered.length === 0) continue;
      const value = covered.length / Math.max(test.costEur, 1);
      if (!pick || value > pick.covered.length / Math.max(pick.test.costEur, 1)) pick = { test, covered };
    }
    if (!pick) break;
    const { test, covered } = pick;
    const target = Math.max(...covered.map((p) => p.entry!.languageTests!.find((r) => r.test === test.languageTestId)!.min));
    const deadline = earliest(covered, today);
    const certificate = bestCertificate(state, test.languageTestId!);
    language.push({ test, target, programmes: covered, met: false, certificate, deadline, ...datesFor(test, deadline?.deadline.date) });
    remaining = remaining.filter((p) => !covered.includes(p));
  }

  // 3. Admission tests, matched by name inside the free-text requirement.
  const admission: AdmissionRequirement[] = [];
  for (const programme of list) {
    for (const text of programme.entry?.admissionTests ?? []) {
      const options = prepTests.filter((t) => t.kind === "admission" && t.match?.test(text));
      const met = options.some((t) => state.details.tests.some((r) => r.status === "taken" && t.match!.test(r.test.toUpperCase())));
      const deadline = applicationDeadline(programme, today);
      const soonest = options.length ? Math.max(...options.map((t) => t.resultsDays)) : 0;
      admission.push({
        programme,
        text,
        options,
        met,
        deadline,
        takeBy: deadline ? addDays(deadline.date, -(soonest + BUFFER_DAYS)) : undefined,
      });
    }
  }

  return {
    programmeCount: list.length,
    language,
    admission: admission.sort((a, b) => (a.deadline?.date ?? "9").localeCompare(b.deadline?.date ?? "9")),
    noLanguage: list.filter((p) => !p.entry?.languageTests?.length),
  };
}

export function universityName(p: Programme) {
  return getUniversity(p.universityId).name;
}

// ---------------------------------------------------------------------------
// Indicative study plan.

/** `then` lists later phases squeezed into this week when time is short. */
export type Milestone = { week: number; date: string; title: string; detail: string; then: string[] };

export type StudyPlan = {
  weeksAvailable: number;
  weeksNeeded: number;
  verdict: "done" | "comfortable" | "tight" | "unrealistic";
  milestones: Milestone[];
};

const phases = [
  { share: 0, title: "Diagnose", detail: "Take an official sample test under timed conditions and note your weakest sections." },
  { share: 0.05, title: "Build foundations", detail: "Work on the weakest skills daily: vocabulary, grammar or maths content, with short untimed exercises." },
  { share: 0.4, title: "Targeted practice", detail: "Practise each section type with official materials and review every mistake." },
  { share: 0.65, title: "Timed sections", detail: "Move to timed section practice; get feedback on writing or speaking where the test has them." },
  { share: 0.82, title: "Full mock exams", detail: "One full timed mock a week, then fix what slipped." },
  { share: 0.97, title: "Final week", detail: "Light review, rest, and check the test-day rules, ID and location." },
];

/** Weekly milestones between today and the exam. Gains are rough averages, not promises. */
export function studyPlan(test: PrepTest, current: number, target: number, examDate: string, today: string): StudyPlan {
  const weeksAvailable = Math.max(0, Math.floor((Date.parse(examDate) - Date.parse(today)) / (7 * 86_400_000)));
  const gain = test.planner?.gainPerWeek ?? 1;
  const weeksNeeded = Math.max(0, Math.ceil((target - current) / gain));
  const verdict: StudyPlan["verdict"] =
    weeksNeeded === 0 ? "done" : weeksAvailable >= weeksNeeded * 1.2 ? "comfortable" : weeksAvailable >= weeksNeeded * 0.8 ? "tight" : "unrealistic";
  const span = Math.max(weeksAvailable, 1);
  // Spread phases over the available weeks; with very little time, later phases merge into the last week.
  const milestones: Milestone[] = [];
  for (const p of phases) {
    const prev = milestones.at(-1)?.week ?? 0;
    const week = Math.max(prev + 1, Math.round(p.share * span) + 1);
    if (week > span) {
      if (milestones.length) milestones[milestones.length - 1].then.push(p.title);
      continue;
    }
    milestones.push({ week, date: addDays(today, (week - 1) * 7), title: p.title, detail: p.detail, then: [] });
  }
  return { weeksAvailable, weeksNeeded, verdict, milestones };
}
