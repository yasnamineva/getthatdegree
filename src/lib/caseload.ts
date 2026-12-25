// Counsellor caseload (ROADMAP §14): one row per student, with a transparent
// risk flag. Pure functions over the student's saved state, shared by the
// dashboard, the CSV export and the AI meeting brief.

import { isSubmitted, statusLabel } from "@/lib/application-status";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { overallStrength, strength } from "@/lib/readiness";
import { completeState, type StudentState } from "@/lib/student-state";
import { isLate, isOpenApplication, tasksFor } from "@/lib/tasks";

export type Risk = "at-risk" | "watch" | "on-track";

export type CaseloadDeadline = { date: string; days: number; programmeId: string; university: string; label: string; status: string; ready: boolean };

export type CaseloadRow = {
  grade: number | null;
  strength: number;
  shortlist: number;
  applications: number;
  submitted: number;
  offers: number;
  overdue: number;
  dueThisWeek: number;
  /** Open applications without a confirmed application deadline. */
  unconfirmed: number;
  nextDeadline: CaseloadDeadline | null;
  deadlines: CaseloadDeadline[];
  daysInactive: number | null;
  risk: Risk;
  /** Why the flag was raised: message keys with vars, in order of importance. */
  reasons: { key: string; vars?: Record<string, string | number> }[];
};

const DAY = 86_400_000;
const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

export function caseloadRow(saved: Partial<StudentState>, updatedAt: string | null, today: string): CaseloadRow {
  const state = completeState(saved);
  const axes = strength(state);
  const weekEnd = new Date(Date.parse(`${today}T00:00:00Z`) + 7 * DAY).toISOString().slice(0, 10);

  let overdue = 0;
  let dueThisWeek = 0;
  let unconfirmed = 0;
  const deadlines: CaseloadDeadline[] = [];
  for (const a of state.applications.filter(isOpenApplication)) {
    const p = getProgramme(a.programmeId);
    if (!p) continue;
    for (const task of tasksFor(state, a, today)) {
      if (task.done || !task.due || task.superseded) continue;
      if (isLate(task, today)) overdue++;
      else if (task.due <= weekEnd) dueThisWeek++;
    }
    const submitted = isSubmitted(a.status);
    if (!submitted && !p.deadlines.some((d) => d.kind === "application" && d.date >= today)) unconfirmed++;
    for (const d of p.deadlines) {
      if (d.date < today || (submitted && d.kind === "application")) continue;
      deadlines.push({ date: d.date, days: days(today, d.date), programmeId: p.id, university: getUniversity(p.universityId).name, label: d.label, status: statusLabel(a), ready: submitted || a.status === "ready_to_submit" });
    }
  }
  deadlines.sort((x, y) => x.date.localeCompare(y.date));

  const apps = state.applications;
  const submitted = apps.filter((a) => isSubmitted(a.status) || a.submission).length;
  const offers = apps.filter((a) => a.status === "offer_received" || a.status === "enrolled").length;
  const daysInactive = updatedAt ? Math.max(0, days(updatedAt.slice(0, 10), today)) : null;
  const grade = state.details.grade ?? null;

  const reasons: CaseloadRow["reasons"] = [];
  let risk: Risk = "on-track";
  const urgent = deadlines.find((d) => d.days <= 14 && !d.ready);
  if (overdue > 0) reasons.push({ key: "{n} overdue tasks", vars: { n: overdue } });
  if (urgent) reasons.push({ key: "Deadline in {n} days, application not ready", vars: { n: urgent.days } });
  if (reasons.length) risk = "at-risk";
  else {
    if (daysInactive !== null && daysInactive >= 30) reasons.push({ key: "Inactive for {n} days", vars: { n: daysInactive } });
    if (grade !== null && grade >= 12 && apps.length === 0) reasons.push({ key: "Final year and no applications yet" });
    if (apps.length === 0 && state.shortlist.length === 0 && !state.assessment) reasons.push({ key: "Hasn't started exploring" });
    if (reasons.length) risk = "watch";
  }

  return {
    grade,
    strength: overallStrength(axes),
    shortlist: state.shortlist.length,
    applications: apps.length,
    submitted,
    offers,
    overdue,
    dueThisWeek,
    unconfirmed,
    nextDeadline: deadlines[0] ?? null,
    deadlines,
    daysInactive,
    risk,
    reasons,
  };
}

export const riskOrder: Record<Risk, number> = { "at-risk": 0, watch: 1, "on-track": 2 };

export const riskLabels: Record<Risk, string> = { "at-risk": "At risk", watch: "Watch", "on-track": "On track" };

/** Class filter values: every class, and students nobody has put in a class yet. */
export const ALL_CLASSES = "";
export const NO_CLASS = "-";

export const compareClasses = (a: string | null, b: string | null) => (a ?? "").localeCompare(b ?? "", "bg", { numeric: true });

/** Class labels in use, 8 before 12. */
export const classList = (students: { classLabel: string | null }[]) =>
  [...new Set(students.map((s) => s.classLabel).filter((c): c is string => !!c))].sort(compareClasses);

export const inClass = (student: { classLabel: string | null }, filter: string) =>
  filter === ALL_CLASSES || (filter === NO_CLASS ? !student.classLabel : student.classLabel === filter);

/**
 * CSV with a header row; values quoted where needed. Names and class labels are
 * typed by students and staff, so text a spreadsheet would run as a formula
 * gets a leading apostrophe.
 */
export function toCsv(rows: (string | number | null)[][], separator: "," | ";" = ",") {
  const cell = (v: string | number | null) => {
    let s = v === null ? "" : String(v);
    if (typeof v === "string" && /^\s*[=+\-@\t\r＝＋－＠]/.test(s)) s = `'${s}`;
    return /[",\r\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return rows.map((r) => r.map(cell).join(separator)).join("\r\n");
}

type T = (key: string, vars?: Record<string, string | number>) => string;
export type NamedRow = { name: string; classLabel: string | null; row: CaseloadRow };

/** The caseload as a spreadsheet. Excel in Bulgarian splits columns on semicolons, in English on commas. */
export function caseloadCsv(students: NamedRow[], t: T, locale: string) {
  const header = [
    t("Name"),
    t("Class"),
    t("Status"),
    t("Why"),
    t("Prepared"),
    t("Shortlist"),
    t("Applications"),
    t("Submitted"),
    t("Offers"),
    t("Overdue tasks"),
    t("Next deadline"),
    t("University"),
    t("Days inactive"),
  ];
  const rows = students.map(({ name, classLabel, row }) => [
    name,
    classLabel,
    t(riskLabels[row.risk]),
    row.reasons.map((r) => t(r.key, r.vars)).join("; "),
    `${row.strength}%`,
    row.shortlist,
    row.applications,
    row.submitted,
    row.offers,
    row.overdue,
    row.nextDeadline?.date ?? "",
    row.nextDeadline?.university ?? "",
    row.daysInactive,
  ]);
  return toCsv([header, ...rows], locale === "bg" ? ";" : ",");
}
