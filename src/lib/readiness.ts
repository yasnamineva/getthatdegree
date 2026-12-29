// Application readiness (ROADMAP §14): the strength radar, the single
// "do this next" action and the pre-submission check per application.
// Everything is computed from the student document, with no extra data.

import { getProgramme, getUniversity, languageTestName } from "@/lib/catalog";
import { documentNeeds, documentTypes, isDocumentReady } from "@/lib/documents";
import { meetsMinGrade } from "@/lib/grades";
import type { Application, StudentState } from "@/lib/student-state";
import { addDays, diplomaComesLater, isLate, isOpenApplication, tasksFor } from "@/lib/tasks";
import type { T } from "@/i18n/translate";
import type { Programme } from "@/lib/types";
import { checkLetter, countWords, formats, letterText } from "@/lib/writing";

export type Axis = "academics" | "language" | "tests" | "activities" | "letters" | "documents";

export type StrengthAxis = {
  axis: Axis;
  /** 0–1. How much is prepared, never a chance of admission. */
  score: number;
  /** False when no target programme has a confirmed requirement here, so the score says nothing. */
  known: boolean;
  /** English message key + vars, translated by the UI. */
  detail: { key: string; vars?: Record<string, string | number> };
  href: string;
};

/** Programmes the student is working towards: applications first, else the shortlist. */
function targets(state: StudentState): Programme[] {
  const ids = state.applications.length ? state.applications.map((a) => a.programmeId) : state.shortlist;
  return ids.map((id) => getProgramme(id)).filter((p): p is Programme => p !== undefined);
}

function languageMet(p: Programme, state: StudentState) {
  const req = p.entry?.languageTests;
  if (!req?.length) return true;
  return req.some((r) => state.details.languages.some((c) => c.test === r.test && c.score >= r.min));
}

function admissionTestsMet(p: Programme, state: StudentState) {
  return (p.entry?.admissionTests ?? []).every((test) =>
    state.details.tests.some((t) => t.status === "taken" && t.test && test.toLowerCase().includes(t.test.toLowerCase())),
  );
}

/** A usable letter for this programme: linked, long enough for its format, no warnings. */
function letterFor(p: Programme, state: StudentState) {
  const letters = state.letters.filter((l) => l.programmeIds.includes(p.id));
  return letters.find((l) => {
    const words = countWords(letterText(l));
    const min = formats[l.kind].minWords ?? 150;
    return words >= min && !checkLetter(l, state.details.activities).some((c) => c.level === "warning");
  });
}

/** Average over the areas we can judge, 0–100. */
export function overallStrength(axes: StrengthAxis[]) {
  const known = axes.filter((a) => a.known);
  return known.length ? Math.round((known.reduce((s, a) => s + a.score, 0) / known.length) * 100) : 0;
}

export function strength(state: StudentState): StrengthAxis[] {
  const progs = targets(state);
  const share = (n: number, d: number) => (d === 0 ? 0 : n / d);
  const avg = state.details.averageGrade;

  const withMin = progs.filter((p) => p.entry?.minGradeBg !== undefined);
  const academics =
    avg === undefined ? 0 : withMin.length ? share(withMin.filter((p) => meetsMinGrade(avg, p.entry?.minGradeBg)).length, withMin.length) : Math.max(0, (avg - 3) / 3);

  const needLanguage = progs.filter((p) => p.entry?.languageTests?.length);
  const language = needLanguage.length ? share(needLanguage.filter((p) => languageMet(p, state)).length, needLanguage.length) : state.details.languages.length ? 1 : 0;

  const needTests = progs.filter((p) => p.entry?.admissionTests?.length);
  const tests = needTests.length ? share(needTests.filter((p) => admissionTestsMet(p, state)).length, needTests.length) : 0;

  const goodActivities = state.details.activities.filter((a) => a.title && a.description.trim().length > 20).length;
  const activities = Math.min(1, goodActivities / 3);

  const letters = progs.length ? share(progs.filter((p) => letterFor(p, state)).length, progs.length) : 0;

  const { needs } = documentNeeds(state);
  const documents = needs.length ? share(needs.filter((n) => isDocumentReady(state.documentStatus[n.id])).length, needs.length) : 0;

  return [
    {
      axis: "academics",
      score: academics,
      known: true,
      href: "/profile",
      detail:
        avg === undefined
          ? { key: "Add your average grade" }
          : withMin.length === 0
            ? { key: "No minimum grade confirmed for your programmes yet" }
            : { key: "Meets the published minimum for {n} of {total}", vars: { n: withMin.filter((p) => meetsMinGrade(avg, p.entry?.minGradeBg)).length, total: withMin.length } },
    },
    {
      axis: "language",
      score: language,
      known: needLanguage.length > 0,
      href: "/tests",
      detail: needLanguage.length
        ? { key: "Certificate covers {n} of {total}", vars: { n: needLanguage.filter((p) => languageMet(p, state)).length, total: needLanguage.length } }
        : { key: "No language requirement confirmed yet" },
    },
    {
      axis: "tests",
      score: tests,
      known: needTests.length > 0,
      href: "/tests",
      detail: needTests.length
        ? { key: "Admission tests done for {n} of {total}", vars: { n: needTests.filter((p) => admissionTestsMet(p, state)).length, total: needTests.length } }
        : { key: "No admission test confirmed yet" },
    },
    { axis: "activities", score: activities, known: true, href: "/profile#activities", detail: { key: "{n} activities described", vars: { n: goodActivities } } },
    {
      axis: "letters",
      score: letters,
      known: true,
      href: "/studio",
      detail: { key: "Ready letters for {n} of {total}", vars: { n: progs.filter((p) => letterFor(p, state)).length, total: progs.length } },
    },
    {
      axis: "documents",
      score: documents,
      known: true,
      href: "/documents",
      detail: { key: "{n} of {total} documents ready", vars: { n: needs.filter((n) => isDocumentReady(state.documentStatus[n.id])).length, total: needs.length } },
    },
  ];
}

export type NextAction = {
  key: string;
  vars?: Record<string, string | number>;
  detail: string;
  /** Placeholder values of a task title; render with taskTitle(). */
  detailVars?: Record<string, string>;
  href: string;
  urgent?: boolean;
};

/** The one most useful thing to do now, in priority order. */
export function nextAction(state: StudentState, today: string): NextAction {
  const open = state.applications.filter(isOpenApplication);

  // 1. Anything overdue or due within a week on an open application.
  for (const a of open) {
    const p = getProgramme(a.programmeId);
    if (!p) continue;
    const task = tasksFor(state, a, today)
      .filter((t) => !t.done && t.due && !t.superseded)
      .sort((x, y) => x.due!.localeCompare(y.due!))[0];
    if (task && (isLate(task, today) || task.due! <= addDays(today, 7))) {
      return {
        key: isLate(task, today) ? "Catch up on {university}" : "Due soon for {university}",
        vars: { university: getUniversity(p.universityId).name },
        detail: task.title,
        detailVars: task.titleVars,
        href: `/applications/${p.id}`,
        urgent: true,
      };
    }
  }

  if (!state.assessment && !state.wizard) return { key: "Find out what fits you", detail: "Take the 10-minute Discover assessment", href: "/discover" };
  if (!state.wizard) return { key: "Find your universities", detail: "Run the University Wizard", href: "/wizard" };
  if (state.shortlist.length === 0) return { key: "Build your shortlist", detail: "Save a few programmes from your matches", href: "/wizard/results" };
  if (state.details.averageGrade === undefined) return { key: "Complete your profile", detail: "Add your average grade so we can check requirements", href: "/profile" };

  const axes = strength(state);
  const weakest = axes.filter((a) => a.known && a.score < 1).sort((a, b) => a.score - b.score)[0];
  if (open.length === 0 && state.shortlist.length > 0) return { key: "Start your first application", detail: "Open a programme from your shortlist and review its plan", href: "/dashboard#applications" };
  if (!weakest) return { key: "You're on track", detail: "Run the check in your application before you submit", href: "/dashboard#applications" };
  const advice: Record<Axis, string> = {
    academics: "Check which programmes match your grades",
    language: "Plan your language test",
    tests: "Plan your admission tests",
    activities: "Describe two or three activities you're proud of",
    letters: "Draft and check your motivation letters",
    documents: "Get your documents ready",
  };
  return { key: "Strengthen your application", detail: advice[weakest.axis], href: weakest.href };
}

export type CheckLevel = "ok" | "warn" | "fail";
export type SubmitCheck = { level: CheckLevel; key: string; vars?: Record<string, string | number>; href?: string };

/** "Ready to submit?" for one application. */
export function checkApplication(state: StudentState, application: Application, today: string, t: T = (key) => key) {
  const p = getProgramme(application.programmeId);
  if (!p) return { verdict: "fail" as CheckLevel, checks: [] as SubmitCheck[], required: 0 };
  const checks: SubmitCheck[] = [];

  const deadline = [...p.deadlines].filter((d) => d.kind === "application").sort((a, b) => a.date.localeCompare(b.date)).find((d) => d.date >= today);
  if (!deadline && p.deadlines.some((d) => d.kind === "application")) checks.push({ level: "fail", key: "The application deadline has passed" });
  else if (deadline) {
    const days = Math.round((Date.parse(deadline.date) - Date.parse(today)) / 86_400_000);
    checks.push({ level: days < 7 ? "warn" : "ok", key: "{days} days until the deadline", vars: { days } });
  } else checks.push({ level: "warn", key: "No confirmed deadline yet: check the official page", href: `/applications/${p.id}` });

  const tasks = tasksFor(state, application, today);
  // General guidance and the submission itself don't count against being ready to submit.
  const left = tasks.filter((t) => !t.done && t.kind !== "route" && t.kind !== "school" && t.kind !== "submit" && !t.afterApplying);
  // Any open required document or requirement means the application isn't ready.
  const required = left.filter((t) => t.necessity === "required" && (t.kind === "requirement" || t.kind === "document")).length;
  checks.push(
    left.length === 0
      ? { level: "ok", key: "Every checklist task is done" }
      : required > 0
        ? { level: "fail", key: required === 1 ? "1 required checklist item is still open" : "{n} required checklist items are still open", vars: { n: required }, href: `/applications/${p.id}` }
      : { level: left.some((t) => isLate(t, today)) ? "fail" : "warn", key: "{n} checklist tasks still open", vars: { n: left.length }, href: `/applications/${p.id}` },
  );

  const min = p.entry?.minGradeBg;
  if (min !== undefined) {
    const avg = state.details.averageGrade;
    checks.push(
      avg === undefined
        ? { level: "warn", key: "Add your average grade to check the requirement", href: "/profile" }
        : meetsMinGrade(avg, min)
          ? { level: "ok", key: "Your average meets the published minimum of {min}", vars: { min: min.toFixed(2) } }
          : { level: "warn", key: "The published minimum is {min}; you have {avg}", vars: { min: min.toFixed(2), avg: avg.toFixed(2) } },
    );
  }

  const lang = p.entry?.languageTests;
  if (!lang?.length) checks.push({ level: "warn", key: "Language requirement not confirmed: check the official page" });
  else {
    checks.push(
      languageMet(p, state)
        ? { level: "ok", key: "Your language certificate meets the minimum" }
        : {
            level: "fail",
            key: "Language certificate needed: {options}",
            vars: { options: lang.map((r) => `${languageTestName(r.test)} ${r.min}`).join(" / ") },
            href: "/tests",
          },
    );
  }

  for (const test of p.entry?.admissionTests ?? []) {
    const done = state.details.tests.some((t) => t.status === "taken" && t.test && test.toLowerCase().includes(t.test.toLowerCase()));
    checks.push(done ? { level: "ok", key: "Admission test done: {test}", vars: { test } } : { level: "warn", key: "Admission test: {test}", vars: { test }, href: "/tests" });
  }

  const needsLetter = p.documents.some((d) => /motivation|statement|essay/i.test(d));
  if (needsLetter) {
    const linked = state.letters.filter((l) => l.programmeIds.includes(p.id));
    if (linked.length === 0) checks.push({ level: "fail", key: "No letter linked to this programme yet", href: "/studio" });
    else {
      const ready = letterFor(p, state);
      checks.push(
        ready
          ? { level: "ok", key: "Letter ready: {title}", vars: { title: ready.title } }
          : { level: "warn", key: "Your letter needs work: open the checks in the Writing Studio", href: `/studio/write?id=${linked[0].id}` },
      );
    }
  }

  const { needs } = documentNeeds(state);
  const mine = needs.filter((n) => n.sourced.some((x) => x.programme.id === p.id));
  // A pupil can't have the diploma ready before June, so its absence isn't a gap.
  const later = diplomaComesLater(p, state.details.grade, deadline?.date);
  const notReady = mine.filter((n) => !isDocumentReady(state.documentStatus[n.id]) && !(later && (n.id === "diploma" || n.id === "matura")));
  if (mine.length === 0) checks.push({ level: "warn", key: "Document list not confirmed: check the official page" });
  else checks.push(
    notReady.length === 0
      ? { level: "ok", key: "All documents marked ready" }
      : {
          level: "warn",
          key: "Documents not ready: {docs}",
          vars: { docs: notReady.map((n) => t(documentTypes[n.id].label)).join(", ") },
          href: "/documents",
        },
  );

  const verdict: CheckLevel = checks.some((c) => c.level === "fail") ? "fail" : checks.some((c) => c.level === "warn") ? "warn" : "ok";
  return { verdict, checks, required };
}
