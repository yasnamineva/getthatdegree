// What happened to an application, as the student reports it. Kept with the
// student's own data. With a separate opt-in, a reduced copy (toShared) goes to
// the shared table that figures are made from. See docs/outcome-data.md.

import type { ApplicationOutcome } from "@/lib/application-status";
import { getProgramme, programmeRegion } from "@/lib/catalog";
import { gradeBand, type GradeBand } from "@/lib/grades";
import type { StudentState } from "@/lib/student-state";
import type { ApplicationStatus, Programme } from "@/lib/types";

export const outcomeDecisions = ["offer", "conditional_offer", "waitlisted", "rejected", "withdrawn", "no_reply"] as const;
export type OutcomeDecision = (typeof outcomeDecisions)[number];

export type OutcomeReport = {
  decision: OutcomeDecision;
  /** Month the decision came, YYYY-MM. */
  decidedMonth?: string;
  enrolled?: boolean;
  /** Bulgarian universities: the student's final admission score. */
  score?: number;
  /** The intake applied for; kept here because the catalogue moves on to the next one. */
  intake?: string;
  reportedAt: string;
};

export type OutcomeConsent = { share: boolean; version: string; at: string };

/** Change it whenever the consent text or the shared fields change: people must then be asked again. */
export const OUTCOME_CONSENT_VERSION = "2026-12-24";

export const decisionLabels: Record<OutcomeDecision, string> = {
  offer: "I got an offer",
  conditional_offer: "I got an offer with conditions",
  waitlisted: "I'm on a waiting list",
  rejected: "I wasn't accepted",
  withdrawn: "I withdrew my application",
  no_reply: "No answer yet",
};

/** The decision a status stands for; null while the student is still waiting or applying. */
export function decisionFor({ status, outcome }: { status: ApplicationStatus; outcome?: ApplicationOutcome }): OutcomeDecision | null {
  if (status === "offer_received") return outcome === "conditional" ? "conditional_offer" : "offer";
  if (status === "enrolled") return "offer";
  if (status === "rejected") return "rejected";
  // Turning down a place means there was an offer.
  if (status === "withdrawn") return outcome === "declined" ? "offer" : "withdrawn";
  return status === "awaiting_decision" && outcome === "waitlisted" ? "waitlisted" : null;
}

/** The application status that matches a report, or null when the current one already does. */
export function statusFor(
  report: Pick<OutcomeReport, "decision" | "enrolled">,
  current: { status: ApplicationStatus; outcome?: ApplicationOutcome },
): { status: ApplicationStatus; outcome?: ApplicationOutcome } | null {
  const offered = report.decision === "offer" || report.decision === "conditional_offer";
  if (offered && report.enrolled) return current.status === "enrolled" ? null : { status: "enrolled" };
  if (report.decision === "no_reply" || decisionFor(current) === report.decision) return null;
  const targets = {
    offer: { status: "offer_received", outcome: "unconditional" },
    conditional_offer: { status: "offer_received", outcome: "conditional" },
    waitlisted: { status: "awaiting_decision", outcome: "waitlisted" },
    rejected: { status: "rejected" },
    withdrawn: { status: "withdrawn" },
  } as const;
  return targets[report.decision];
}

/** Bulgarian universities rank by an admission score, so only they get that question. */
export const asksForScore = (programme: Programme) => programmeRegion(programme) === "bulgaria";

// Waiting too long -----------------------------------------------------------------

const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** First day by which studies have surely begun. Season names and bare years count as October. */
export function intakeStart(intake: string): string | null {
  const year = intakeYear(intake);
  if (!year) return null;
  const named = months.findIndex((m) => new RegExp(`\\b${m} ${year}`, "i").test(intake));
  return `${year}-${String((named < 0 ? 9 : named) + 1).padStart(2, "0")}-01`;
}

/** The last confirmed results date if we hold one, otherwise the start of studies. Never an estimate of ours. */
export function expectedDecisionBy(programme: Programme, intake = programme.intake): string | null {
  const results = (programme.record?.dates ?? []).flatMap((d) => (d.type === "decision" && d.status === "confirmed" && d.date && intake === programme.intake ? [d.date] : []));
  return results.sort().at(-1) ?? intakeStart(intake);
}

/** Submitted applications that should have an answer by now, but have no result recorded. */
export function awaitingResult(state: StudentState, today: string) {
  return state.applications.filter((a) => {
    const programme = getProgramme(a.programmeId);
    if (!programme || state.outcomeReports[a.programmeId]) return false;
    if (a.status !== "submitted" && (a.status !== "awaiting_decision" || a.outcome === "waitlisted")) return false;
    const by = expectedDecisionBy(programme, a.intake);
    return by !== null && by < today;
  });
}

// Sharing ---------------------------------------------------------------------------

export type DiplomaType = "bulgarian" | "ib" | "foreign";

/** Everything that leaves the student's own data, and nothing else. */
export type SharedOutcome = {
  programmeId: string;
  intakeYear: number;
  decision: OutcomeDecision;
  decidedMonth: string | null;
  gradeBand: GradeBand | null;
  diplomaType: DiplomaType | null;
  score: number | null;
};

export function intakeYear(intake: string): number | null {
  const year = intake.match(/\b20\d\d/)?.[0];
  return year ? Number(year) : null;
}

/** Whole points; tens above 100, where a whole point would be nearly exact. */
export const roundScore = (score: number) => (score > 100 ? Math.round(score / 10) * 10 : Math.max(1, Math.round(score)));

export function toShared(programmeId: string, report: OutcomeReport, { details, applications }: Pick<StudentState, "details" | "applications">): SharedOutcome | null {
  const programme = getProgramme(programmeId);
  if (!programme) return null;
  const year = intakeYear(report.intake ?? applications.find((a) => a.programmeId === programmeId)?.intake ?? programme.intake);
  if (!year) return null;
  const { averageGrade, schoolType } = details;
  return {
    programmeId,
    intakeYear: year,
    decision: report.decision,
    decidedMonth: report.decision === "no_reply" ? null : (report.decidedMonth ?? null),
    gradeBand: averageGrade === undefined ? null : gradeBand(averageGrade),
    diplomaType: !schoolType ? null : schoolType === "ib" || schoolType === "foreign" ? schoolType : "bulgarian",
    score: report.score !== undefined && asksForScore(programme) ? roundScore(report.score) : null,
  };
}

export const sharedOutcomes = (state: StudentState) =>
  Object.entries(state.outcomeReports).flatMap(([id, report]) => toShared(id, report, state) ?? []);

/** False again when the consent text has changed since the student agreed. */
export const isSharing = (consent: OutcomeConsent | null) => Boolean(consent?.share && consent.version === OUTCOME_CONSENT_VERSION);

export type SharingAccount = { configured: boolean; user: unknown; profile: { role: string; birth_date: string | null } | null; consent: string };
/** Can this visitor share at all? The database checks the same rules again. */
export function sharingAccess({ configured, user, profile, consent }: SharingAccount): "browser_only" | "signed_out" | "blocked" | "ok" {
  if (!configured) return "browser_only";
  if (!user) return "signed_out";
  if (profile?.role !== "student" || !profile.birth_date) return "blocked";
  return consent === "not-needed" || consent === "granted" ? "ok" : "blocked";
}

export type SharingErrorCode = "unauthenticated" | "consent_required" | "not_configured" | "rate_limited" | "failed";
export type SharingResult = { ok: true; data: SharedOutcome[] } | { ok: false; code: SharingErrorCode };

export const sharingErrors: Record<SharingErrorCode, string> = {
  unauthenticated: "Sign in again, then try once more.",
  consent_required: "Your account can't share yet. Add your date of birth in your account. If you're under 14, a parent has to approve it first.",
  not_configured: "Sharing isn't switched on yet.",
  rate_limited: "Too many requests. Wait a few minutes and try again.",
  failed: "We couldn't reach the server. Try again.",
};

async function call(init: RequestInit, fetcher: typeof fetch): Promise<SharingResult> {
  try {
    const response = await fetcher("/api/v1/me/outcomes", { cache: "no-store", ...init });
    const body = (await response.json().catch(() => null)) as { data?: SharedOutcome[]; error?: { code?: string } } | null;
    if (response.ok && Array.isArray(body?.data)) return { ok: true, data: body.data };
    const code = body?.error?.code;
    return { ok: false, code: code && Object.hasOwn(sharingErrors, code) ? (code as SharingErrorCode) : "failed" };
  } catch {
    return { ok: false, code: "failed" };
  }
}

/** What the shared table holds about the signed-in student. */
export const listShared = (fetcher: typeof fetch = fetch) => call({}, fetcher);

/** Makes the shared rows equal to these: results left out are deleted. Safe to repeat. */
export const shareOutcomes = (outcomes: SharedOutcome[], fetcher: typeof fetch = fetch) =>
  call({ method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ consentVersion: OUTCOME_CONSENT_VERSION, outcomes }) }, fetcher);

/** Deletes every shared row. */
export const withdrawOutcomes = (fetcher: typeof fetch = fetch) => call({ method: "DELETE" }, fetcher);
