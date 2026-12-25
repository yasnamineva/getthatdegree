// Data-quality checks for programme records (instructions §5.11, §13.2).
// `error` blocks a record from the catalogue build; `warning` goes to review.

import type { Evidence, ProgrammeRecord } from "@/lib/evidence";

export type QualityIssue = {
  programmeId: string;
  field: string;
  type: "missing" | "no_evidence" | "invalid" | "conflict" | "duplicate" | "unofficial_source" | "incomplete";
  severity: "error" | "warning";
  message: string;
};

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const YEAR = /^\d{4}\/\d{2}$/;
const languageTests = new Set(["ielts", "toefl", "cambridge", "pte", "duolingo", "testdaf", "dsh", "goethe", "delf-dalf", "dele", "cils", "nt2"]);
const isDate = (v: string) => ISO.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const isUrl = (v: string) => {
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
};

export function checkRecord(r: ProgrammeRecord): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const add = (severity: QualityIssue["severity"], type: QualityIssue["type"], field: string, message: string) =>
    issues.push({ programmeId: r.programmeId, field, type, severity, message });

  const evidence = (field: string, list: Evidence[], needed: boolean) => {
    if (needed && list.length === 0) add("error", "no_evidence", field, "Has a value but no source.");
    for (const e of list) {
      if (!isUrl(e.url)) add("error", "invalid", field, `Bad source URL: ${e.url}`);
      if (!isDate(e.checkedAt)) add("error", "invalid", field, `Bad checked date: ${e.checkedAt}`);
      if (!e.excerpt?.trim()) add("error", "no_evidence", field, "Source has no supporting quote.");
    }
    if (needed && list.length && !list.some((e) => e.tier <= 2)) add("error", "unofficial_source", field, "No official source.");
  };

  if (!r.officialTitle?.trim()) add("error", "missing", "officialTitle", "No official title.");
  for (const key of ["programmeUrl", "admissionsUrl"] as const) if (!isUrl(r[key])) add("error", "invalid", key, "Needs an https URL.");
  if (!YEAR.test(r.academicYear)) add("error", "invalid", "academicYear", 'Use the form "2027/28".');
  if (!/\d{4}/.test(r.intake)) add("error", "invalid", "intake", "The intake needs a year.");
  if (!isDate(r.checkedAt)) add("error", "invalid", "checkedAt", "Bad checked date.");
  if ((r.status === "verified" || r.status === "published") && !r.review) add("error", "invalid", "status", "Only a human review can verify a record.");
  if (r.activeForIntake === null) add("warning", "incomplete", "activeForIntake", "Not confirmed that the programme runs for this intake.");
  if (r.activeForIntake === false && r.status !== "withdrawn") add("warning", "conflict", "activeForIntake", "Not running for this intake: withdraw it.");

  const ids = new Set<string>();
  const unique = (id: string, field: string) => {
    if (ids.has(id)) add("error", "duplicate", field, `Duplicate id ${id}.`);
    ids.add(id);
  };

  for (const q of r.requirements) {
    const field = `requirements.${q.id}`;
    unique(`r:${q.id}`, field);
    evidence(field, q.evidence, q.status !== "unverified");
    if (!q.applicantCategory?.trim()) add("error", "missing", field, "No applicant category.");
    if (q.mandatory === "conditional" && !q.condition) add("warning", "incomplete", field, "Conditional, but the condition isn't stated.");
    if (q.status === "conflicting") add("warning", "conflict", field, "Official pages disagree.");
    if (q.status === "unverified" && q.value) add("error", "no_evidence", field, "An unverified requirement can't hold a comparable value.");
    const min = q.value?.minGradeBg;
    if (min !== undefined && (min < 2 || min > 6)) add("error", "invalid", field, "Bulgarian grades run from 2 to 6.");
    for (const l of q.value?.languageTests ?? []) if (!languageTests.has(l.test)) add("error", "invalid", field, `Unknown language test ${l.test}.`);
  }
  if (!r.requirements.some((q) => q.type === "academic" && q.status === "sourced")) add("warning", "missing", "requirements", "No sourced academic requirement.");
  if (!r.requirements.some((q) => q.type === "language" && q.status === "sourced")) add("warning", "missing", "requirements", "No sourced language requirement.");

  for (const f of r.fees) {
    const field = `fees.${f.id}`;
    unique(`f:${f.id}`, field);
    evidence(field, f.evidence, f.amount !== null);
    if (f.amount !== null && (!f.currency || !f.period)) add("error", "incomplete", field, "An amount needs a currency and period.");
    if (f.amount !== null && !f.academicYear) add("warning", "incomplete", field, "The source doesn't state the academic year.");
    if (f.amount !== null && f.status === "unverified") add("error", "no_evidence", field, "An unverified fee can't show an amount.");
    if (f.amount !== null && f.academicYear && f.academicYear !== r.academicYear) add("warning", "incomplete", field, `Published for ${f.academicYear}, not ${r.academicYear}.`);
    if (f.status === "conflicting") add("warning", "conflict", field, "Official pages disagree.");
  }
  if (!r.fees.some((f) => f.kind === "tuition" && f.appliesToBulgarian && f.amount !== null)) add("warning", "missing", "fees", "No sourced tuition fee for a Bulgarian applicant.");

  for (const d of r.dates) {
    const field = `dates.${d.id}`;
    unique(`d:${d.id}`, field);
    evidence(field, d.evidence, d.date !== null);
    if (d.date !== null && !isDate(d.date)) add("error", "invalid", field, `Bad date ${d.date}.`);
    if (d.status === "confirmed" && d.date === null) add("error", "invalid", field, "Confirmed, but has no date.");
    if (!YEAR.test(d.academicYear) || !/\d{4}/.test(d.intake) || !d.applicantCategory?.trim()) add("error", "incomplete", field, "A date needs an academic year, intake and applicant category.");
    if (d.conflict) {
      add("warning", "conflict", field, d.conflict);
      if (d.date !== null) add("error", "conflict", field, "A conflicting date must stay empty until resolved.");
    }
    if (d.date && !d.timezone) add("warning", "incomplete", field, "Timezone not stated.");
  }
  if (!r.dates.some((d) => d.type === "application_close" && d.date)) add("warning", "missing", "dates", "No confirmed application deadline for this intake.");
  if (r.unresolvedQuestions.length) add("warning", "incomplete", "unresolvedQuestions", `${r.unresolvedQuestions.length} open question(s).`);
  return issues;
}

/** Records fit to load: known programme, no duplicates, no blocking error. */
export function checkRecords(records: ProgrammeRecord[], knownIds: Set<string>): QualityIssue[] {
  const seen = new Set<string>();
  return records.flatMap((r) => {
    const issues = checkRecord(r);
    if (!knownIds.has(r.programmeId))
      issues.push({ programmeId: r.programmeId, field: "programmeId", type: "invalid", severity: "error", message: "Unknown programme id." });
    if (seen.has(r.programmeId))
      issues.push({ programmeId: r.programmeId, field: "programmeId", type: "duplicate", severity: "error", message: "Two records for one programme." });
    seen.add(r.programmeId);
    return issues;
  });
}
