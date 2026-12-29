// The student document: shape, defaults and the upgrade of documents saved by
// earlier versions. No browser APIs, so route handlers can use it too.

import { cleanBudget, cleanDetails } from "@/lib/limits";
import { upgradeStatus, type ApplicationOutcome, type StatusChange, type Submission } from "@/lib/application-status";
import { upgradePackageId } from "@/lib/packages";
import type { OutcomeConsent, OutcomeReport } from "@/lib/outcomes";
import type { DecisionWeights, OfferDetails } from "@/lib/offers";
import type {
  ApplicationStatus,
  AssessmentResult,
  CareerPrefs,
  Letter,
  PaidPackageId,
  ProfileDetails,
  StudentProfile,
  WizardAnswers,
} from "@/lib/types";

export type Application = {
  programmeId: string;
  status: ApplicationStatus;
  outcome?: ApplicationOutcome;
  /** Ticks from the first checklist version, keyed by document name. Read-only: new changes go to taskStates. */
  documents: Record<string, boolean>;
  startedAt: string;
  /** The intake the student confirmed when starting. */
  intake?: string;
  /** Only what the student confirmed; the app never submits anything. */
  submission?: Submission;
  statusHistory?: StatusChange[];
};

/** §5.4 task lifecycle. */
export type TaskStatus = "not_started" | "in_progress" | "blocked" | "completed" | "not_applicable";

export type TaskState = {
  status: TaskStatus;
  note?: string;
  /** Why the task doesn't apply; required for not_applicable. */
  reason?: string;
  updatedAt: string;
};

export const documentStatuses = [
  "not_requested",
  "needed",
  "requested_from_school",
  "received",
  "translation_needed",
  "ready_to_upload",
  "uploaded",
  "accepted",
  "rejected_or_incomplete",
  "not_applicable",
] as const;
/** §5.6. */
export type DocumentStatus = (typeof documentStatuses)[number];

export type StudentState = {
  profile: StudentProfile | null;
  /** Null means Free. */
  packageId: PaidPackageId | null;
  /** From the first packages; kept so old documents load unchanged, no longer used. */
  extraSlots: number;
  shortlist: string[];
  applications: Application[];
  details: ProfileDetails;
  wizard: WizardAnswers | null;
  assessment: AssessmentResult | null;
  /** Ticks from the first checklist version, keyed `${programmeId}:${taskId}`. Read-only: see taskStates. */
  tasks: Record<string, boolean>;
  /** Status and notes per task, keyed `${programmeId}:${taskId}`. */
  taskStates: Record<string, TaskState>;
  /** Saved budget-calculator inputs (M10), owned by that module. */
  budget: Record<string, unknown> | null;
  letters: Letter[];
  /** Preparation status per document type (M9), keyed by DocumentTypeId. */
  documentStatus: Record<string, DocumentStatus>;
  /** Values from the old three-step status that have no exact equivalent, until the student updates them. */
  documentStatusBefore: Record<string, string>;
  careerPrefs: CareerPrefs | null;
  savedCareers: string[];
  /** Scholarships in the student's plan, by id (src/data/scholarships.json). */
  savedScholarships: string[];
  /** Scholarship documents that are ready, keyed `${scholarshipId}:${documentId}`. */
  scholarshipDocuments: Record<string, boolean>;
  /** Offer details per programme (M12), keyed by programmeId. */
  offers: Record<string, OfferDetails>;
  /** How much each factor counts in the decision helper. */
  decisionWeights: DecisionWeights | null;
  /** Completed departure-checklist items, keyed `${countryId}:${itemId}`. */
  departure: Record<string, boolean>;
  /** What the student told us happened, keyed by programmeId. */
  outcomeReports: Record<string, OutcomeReport>;
  /** Consent to add those results to the anonymous figures; null until asked. */
  outcomeConsent: OutcomeConsent | null;
};

export const emptyDetails: ProfileDetails = { grades: [], languages: [], tests: [], activities: [] };

export const emptyState: StudentState = {
  profile: null,
  packageId: null,
  extraSlots: 0,
  shortlist: [],
  applications: [],
  details: emptyDetails,
  wizard: null,
  assessment: null,
  tasks: {},
  taskStates: {},
  budget: null,
  letters: [],
  documentStatus: {},
  documentStatusBefore: {},
  careerPrefs: null,
  savedCareers: [],
  savedScholarships: [],
  scholarshipDocuments: {},
  offers: {},
  decisionWeights: null,
  departure: {},
  outcomeReports: {},
  outcomeConsent: null,
};

const oldDocumentStatus: Record<string, DocumentStatus> = { todo: "needed", "in-progress": "needed", ready: "ready_to_upload" };

function upgradeDocuments(saved: Record<string, string> | null | undefined, before: Record<string, string> | null | undefined) {
  const documentStatus: Record<string, DocumentStatus> = {};
  const documentStatusBefore = { ...before };
  for (const [id, value] of Object.entries(saved ?? {})) {
    if (documentStatuses.includes(value as DocumentStatus)) {
      documentStatus[id] = value as DocumentStatus;
      continue;
    }
    documentStatus[id] = oldDocumentStatus[value] ?? "needed";
    // "In progress" doesn't say where the paper is, so keep it and ask rather than guess.
    if (value !== "todo" && value !== "ready") documentStatusBefore[id] = value;
  }
  return { documentStatus, documentStatusBefore };
}

/**
 * A complete, current document from whatever was saved: fills in fields added
 * since and upgrades old statuses. Every read of saved state must go through it.
 */
export function completeState(saved: Partial<StudentState> | null | undefined): StudentState {
  const s = saved ?? {};
  // Cloud documents may hold null where a list or map is expected.
  const present = Object.fromEntries(Object.entries(s).filter(([, v]) => v !== null && v !== undefined));
  return {
    ...emptyState,
    ...present,
    packageId: upgradePackageId(s.packageId),
    details: cleanDetails({ ...emptyDetails, ...s.details }),
    budget: cleanBudget(s.budget ?? null),
    applications: (s.applications ?? []).filter(Boolean).map((a) => {
      const { status, outcome } = upgradeStatus(a.status, a.outcome);
      const next: Application = { ...a, documents: a.documents ?? {}, status };
      if (outcome) next.outcome = outcome;
      else delete next.outcome;
      return next;
    }),
    ...upgradeDocuments(s.documentStatus, s.documentStatusBefore),
  };
}
