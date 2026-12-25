// Application statuses (instructions §5.4) and the upgrade of older saved data.

import type { ApplicationStatus } from "@/lib/types";

export const applicationStatuses: ApplicationStatus[] = [
  "considering",
  "preparing",
  "ready_to_submit",
  "submitted",
  "awaiting_decision",
  "offer_received",
  "rejected",
  "withdrawn",
  "enrolled",
];

export const applicationStatusLabels: Record<ApplicationStatus, string> = {
  considering: "Considering",
  preparing: "Preparing",
  ready_to_submit: "Ready to submit",
  submitted: "Submitted",
  awaiting_decision: "Awaiting a decision",
  offer_received: "Offer received",
  rejected: "Not successful",
  withdrawn: "Withdrawn",
  enrolled: "Enrolled",
};

/** Detail within a status: what kind of offer, or where the decision stands. */
export type ApplicationOutcome = "interview" | "waitlisted" | "conditional" | "unconditional" | "accepted" | "declined";

export const outcomeLabels: Record<ApplicationOutcome, string> = {
  interview: "Interview / selection",
  waitlisted: "Waitlisted",
  conditional: "Conditional offer",
  unconditional: "Unconditional offer",
  accepted: "Accepted",
  declined: "Declined",
};

/** The details that make sense within each status. */
export const outcomesFor: Partial<Record<ApplicationStatus, ApplicationOutcome[]>> = {
  awaiting_decision: ["interview", "waitlisted"],
  offer_received: ["conditional", "unconditional", "accepted"],
  withdrawn: ["declined"],
};

const legacy: Record<string, { status: ApplicationStatus; outcome?: ApplicationOutcome }> = {
  researching: { status: "considering" },
  ready: { status: "ready_to_submit" },
  interview: { status: "awaiting_decision", outcome: "interview" },
  waitlisted: { status: "awaiting_decision", outcome: "waitlisted" },
  "conditional-offer": { status: "offer_received", outcome: "conditional" },
  offer: { status: "offer_received", outcome: "unconditional" },
  accepted: { status: "offer_received", outcome: "accepted" },
  declined: { status: "withdrawn", outcome: "declined" },
};

/** Accepts anything saved by an earlier version; unknown values fall back to "considering". */
export function upgradeStatus(saved: string, outcome?: ApplicationOutcome): { status: ApplicationStatus; outcome?: ApplicationOutcome } {
  if (Object.hasOwn(legacy, saved)) return legacy[saved];
  return applicationStatuses.includes(saved as ApplicationStatus) ? { status: saved as ApplicationStatus, outcome } : { status: "considering" };
}

/** English label for a status and its detail, e.g. "Conditional offer". */
export function statusLabel(a: { status: ApplicationStatus; outcome?: ApplicationOutcome }) {
  return a.outcome && outcomesFor[a.status]?.includes(a.outcome) ? outcomeLabels[a.outcome] : applicationStatusLabels[a.status];
}

const afterSubmission = new Set<ApplicationStatus>(["submitted", "awaiting_decision", "offer_received", "rejected", "enrolled"]);

/** True for statuses that only make sense once the student has sent the application. */
export const isSubmitted = (status: ApplicationStatus) => afterSubmission.has(status);

/** What the student told us about sending the application in the official portal. */
export type Submission = { submittedOn: string; reference?: string; confirmedAt: string };

export type StatusChange = { status: ApplicationStatus; outcome?: ApplicationOutcome; at: string; source: "student" };

type StatusFields = { status: ApplicationStatus; outcome?: ApplicationOutcome; submission?: Submission; statusHistory?: StatusChange[] };

/** Moving past "ready to submit" needs the student's own confirmation (§5.4, §6.5). */
export function needsSubmissionConfirmation(a: StatusFields, next: ApplicationStatus) {
  return isSubmitted(next) && !isSubmitted(a.status) && !a.submission;
}

/** The changed application, or the same object when the change isn't allowed or changes nothing. */
export function applyStatus<A extends StatusFields>(
  a: A,
  next: ApplicationStatus,
  at: string,
  { outcome, submission }: { outcome?: ApplicationOutcome; submission?: Omit<Submission, "confirmedAt"> } = {},
): A {
  if (needsSubmissionConfirmation(a, next) && !submission?.submittedOn) return a;
  const validOutcome = outcome && outcomesFor[next]?.includes(outcome) ? outcome : undefined;
  if (a.status === next && a.outcome === validOutcome && !submission) return a;
  const changed: A = { ...a, status: next, outcome: validOutcome };
  if (submission) changed.submission = { ...submission, confirmedAt: at };
  // Back to preparing means it wasn't sent after all: ask again next time. The history keeps the earlier entry.
  else if (!isSubmitted(next) && next !== "withdrawn") delete changed.submission;
  if (a.status !== next || a.outcome !== validOutcome)
    changed.statusHistory = [...(a.statusHistory ?? []), { status: next, ...(validOutcome && { outcome: validOutcome }), at, source: "student" }];
  return changed;
}
