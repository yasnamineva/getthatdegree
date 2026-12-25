// Data-quality numbers for the admin overview (instructions §14), computed
// from programme records alone. They describe our data, not any student.

import { daysOld, isHumanVerified, isStaleDate, isStaleRecord, type ProgrammeRecord } from "@/lib/evidence";
import { checkRecord } from "@/lib/record-quality";

const hasOfficial = (evidence: { tier: number }[]) => evidence.some((e) => e.tier <= 2);

/** The values a student must be able to rely on, and whether an official source backs each one. */
export function criticalFields(r: ProgrammeRecord) {
  return {
    academic: r.requirements.some((q) => q.type === "academic" && q.status === "sourced" && hasOfficial(q.evidence)),
    language: r.requirements.some((q) => q.type === "language" && q.status === "sourced" && hasOfficial(q.evidence)),
    tuition: r.fees.some((f) => f.kind === "tuition" && f.appliesToBulgarian === true && f.amount !== null && f.status === "sourced" && hasOfficial(f.evidence)),
    deadline: r.dates.some((d) => d.type === "application_close" && d.date !== null && d.status === "confirmed" && hasOfficial(d.evidence)),
  };
}

const median = (values: number[]) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

/** Null when there is nothing to divide by: that isn't 0%. */
const share = (n: number, of: number) => (of ? n / of : null);

export function qualityOverview(records: ProgrammeRecord[], programmeCount: number, today: string) {
  const critical = records.flatMap((r) => Object.values(criticalFields(r)));
  const checked = records.flatMap((r) => r.dates.filter((d) => d.date && d.evidence.length).map((d) => d.evidence[0].checkedAt));
  const issues = records.map((r) => checkRecord(r));
  const stale = records.filter((r) => isStaleRecord(r.checkedAt, today)).length;
  return {
    programmes: programmeCount,
    withRecord: records.length,
    recordShare: share(records.length, programmeCount),
    criticalSourced: critical.filter(Boolean).length,
    criticalTotal: critical.length,
    criticalShare: share(critical.filter(Boolean).length, critical.length),
    medianDateAge: median(checked.map((c) => daysOld(c, today))),
    datesChecked: checked.length,
    staleDates: checked.filter((c) => isStaleDate(c, today)).length,
    stale,
    staleShare: share(stale, records.length),
    conflicts: issues.filter((list) => list.some((i) => i.type === "conflict")).length,
    blocked: issues.filter((list) => list.some((i) => i.severity === "error")).length,
    humanVerified: records.filter((r) => isHumanVerified(r, today)).length,
  };
}

export type QualityOverview = ReturnType<typeof qualityOverview>;
