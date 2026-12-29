"use client";

// Browser-only stand-in for the student backend. Components talk to it via
// useStudent() and the exported actions, so swapping it for API calls later
// does not touch the UI.

import { useSyncExternalStore } from "react";
import { getProgramme, getUniversity, programmeRegion } from "@/lib/catalog";
import { applyStatus, type ApplicationOutcome, type Submission } from "@/lib/application-status";
import type { OutcomeConsent, OutcomeReport } from "@/lib/outcomes";
import type { DecisionWeights, OfferDetails } from "@/lib/offers";
import { taskKey } from "@/lib/school-steps";
import { completeState, emptyState, type DocumentStatus, type StudentState, type TaskState } from "@/lib/student-state";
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

export { emptyDetails } from "@/lib/student-state";
export type { Application, DocumentStatus, StudentState, TaskState, TaskStatus } from "@/lib/student-state";

const KEY = "uniplatform:student:v1";

const empty = emptyState;

const listeners = new Set<() => void>();
let cache: StudentState | null = null;

function read(): StudentState {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = completeState(raw ? JSON.parse(raw) : {});
  } catch {
    cache = empty;
  }
  return cache!;
}

function write(update: (s: StudentState) => StudentState) {
  cache = update(read());
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage unavailable (private mode): keep state in memory only.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Whole-document access for cloud sync (src/lib/auth.tsx). */
export const studentSync = {
  get: read,
  replace(next: Partial<StudentState>) {
    write(() => completeState(next));
  },
  subscribe,
  /** True when nothing worth uploading has been entered yet. */
  isEmpty(s: Partial<StudentState> | null | undefined) {
    return JSON.stringify(completeState(s)) === JSON.stringify(empty);
  },
};

export function useStudent() {
  return useSyncExternalStore(subscribe, read, () => empty);
}

/** True once the client store has been read; false during prerender/hydration. */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export type StartCheck = { ok: true } | { ok: false; reason: string };

const finished: ApplicationStatus[] = ["rejected", "withdrawn"];

/** Countries outside Bulgaria with a current application; rejected and withdrawn ones don't count. */
export function countriesAbroad(state: StudentState) {
  const current = state.applications.filter((a) => !finished.includes(a.status)).map((a) => getProgramme(a.programmeId));
  return [...new Set(current.flatMap((p) => (p && programmeRegion(p) !== "bulgaria" ? [getUniversity(p.universityId).country] : [])))];
}

/** Free covers Bulgaria and one country abroad at a time; paid packages cover every country. */
export function canStartApplication(state: StudentState, programmeId: string): StartCheck {
  const programme = getProgramme(programmeId);
  if (!programme) return { ok: false, reason: "Unknown programme" };
  if (state.applications.some((a) => a.programmeId === programmeId)) return { ok: false, reason: "Already started" };
  if (state.packageId || programmeRegion(programme) === "bulgaria") return { ok: true };
  const { country } = getUniversity(programme.universityId);
  if (countriesAbroad(state).some((c) => c !== country)) return { ok: false, reason: "Free covers Bulgaria and one country abroad at a time. To apply in several countries, you need Plus" };
  return { ok: true };
}

export const studentActions = {
  saveProfile(profile: StudentProfile) {
    write((s) => ({ ...s, profile }));
  },
  choosePackage(packageId: PaidPackageId) {
    write((s) => ({ ...s, packageId }));
  },
  toggleShortlist(programmeId: string) {
    write((s) => ({
      ...s,
      shortlist: s.shortlist.includes(programmeId)
        ? s.shortlist.filter((id) => id !== programmeId)
        : [...s.shortlist, programmeId],
    }));
  },
  /** Called only after the student has reviewed the draft checklist (applications/[programmeId]). */
  startApplication(programmeId: string, today: string) {
    const at = new Date().toISOString();
    write((s) => {
      if (!canStartApplication(s, programmeId).ok) return s;
      return {
        ...s,
        shortlist: s.shortlist.includes(programmeId) ? s.shortlist : [...s.shortlist, programmeId],
        applications: [
          ...s.applications,
          {
            programmeId,
            status: "preparing",
            documents: {},
            startedAt: today,
            intake: getProgramme(programmeId)?.intake,
            statusHistory: [{ status: "preparing", at, source: "student" }],
          },
        ],
      };
    });
  },
  removeApplication(programmeId: string) {
    const others = <V,>(map: Record<string, V>) => Object.fromEntries(Object.entries(map).filter(([key]) => !key.startsWith(`${programmeId}:`)));
    write((s) => ({
      ...s,
      applications: s.applications.filter((a) => a.programmeId !== programmeId),
      tasks: others(s.tasks),
      taskStates: others(s.taskStates),
    }));
  },
  /** Statuses after submission are ignored until the student confirms they sent it (see StatusSelect). */
  setStatus(
    programmeId: string,
    status: ApplicationStatus,
    detail?: { outcome?: ApplicationOutcome; submission?: Omit<Submission, "confirmedAt"> },
  ) {
    const at = new Date().toISOString();
    write((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.programmeId === programmeId ? applyStatus(a, status, at, detail) : a)),
    }));
  },
  /** `reason` is required for not_applicable; without it nothing changes. */
  setTask(programmeId: string, taskId: string, next: Omit<TaskState, "updatedAt">) {
    if (next.status === "not_applicable" && !next.reason?.trim()) return;
    const updatedAt = new Date().toISOString();
    write((s) => ({ ...s, taskStates: { ...s.taskStates, [taskKey(programmeId, taskId)]: { ...next, updatedAt } } }));
  },
  updateDetails(patch: Partial<ProfileDetails>) {
    write((s) => ({ ...s, details: { ...s.details, ...patch } }));
  },
  saveWizard(answers: WizardAnswers) {
    write((s) => ({ ...s, wizard: answers }));
  },
  saveAssessment(result: AssessmentResult) {
    write((s) => ({ ...s, assessment: result }));
  },
  saveBudget(budget: Record<string, unknown>) {
    write((s) => ({ ...s, budget }));
  },
  addToShortlist(programmeIds: string[]) {
    write((s) => ({ ...s, shortlist: [...new Set([...s.shortlist, ...programmeIds])] }));
  },
  saveLetter(letter: Letter) {
    write((s) => ({
      ...s,
      letters: s.letters.some((l) => l.id === letter.id)
        ? s.letters.map((l) => (l.id === letter.id ? letter : l))
        : [...s.letters, letter],
    }));
  },
  deleteLetter(id: string) {
    write((s) => ({ ...s, letters: s.letters.filter((l) => l.id !== id) }));
  },
  setDocumentStatus(id: string, status: DocumentStatus) {
    write((s) => {
      const documentStatusBefore = { ...s.documentStatusBefore };
      delete documentStatusBefore[id];
      return { ...s, documentStatus: { ...s.documentStatus, [id]: status }, documentStatusBefore };
    });
  },
  saveCareerPrefs(prefs: CareerPrefs) {
    write((s) => ({ ...s, careerPrefs: prefs }));
  },
  toggleSavedCareer(id: string) {
    write((s) => ({
      ...s,
      savedCareers: s.savedCareers.includes(id) ? s.savedCareers.filter((c) => c !== id) : [...s.savedCareers, id],
    }));
  },
  toggleScholarship(id: string) {
    write((s) => ({ ...s, savedScholarships: s.savedScholarships.includes(id) ? s.savedScholarships.filter((x) => x !== id) : [...s.savedScholarships, id] }));
  },
  setScholarshipDocument(id: string, documentId: string, ready: boolean) {
    write((s) => ({ ...s, scholarshipDocuments: { ...s.scholarshipDocuments, [`${id}:${documentId}`]: ready } }));
  },
  saveOffer(programmeId: string, offer: OfferDetails) {
    write((s) => ({ ...s, offers: { ...s.offers, [programmeId]: offer } }));
  },
  /** UCAS allows one firm and one insurance choice: picking one clears it elsewhere. */
  setUcasChoice(programmeId: string, choice: "firm" | "insurance" | null) {
    write((s) => {
      const offers = Object.fromEntries(
        Object.entries(s.offers).map(([id, o]) => [id, choice && id !== programmeId && o.ucasChoice === choice ? { ...o, ucasChoice: null } : o]),
      );
      const current = offers[programmeId] ?? { conditions: [] };
      return { ...s, offers: { ...offers, [programmeId]: { ...current, ucasChoice: choice } } };
    });
  },
  saveDecisionWeights(weights: DecisionWeights) {
    write((s) => ({ ...s, decisionWeights: weights }));
  },
  toggleDeparture(key: string) {
    write((s) => ({ ...s, departure: { ...s.departure, [key]: !s.departure[key] } }));
  },
  /** Null removes the report. */
  saveOutcome(programmeId: string, report: OutcomeReport | null) {
    write((s) => {
      const outcomeReports = { ...s.outcomeReports };
      if (report) outcomeReports[programmeId] = report;
      else delete outcomeReports[programmeId];
      return { ...s, outcomeReports };
    });
  },
  setOutcomeConsent(consent: OutcomeConsent) {
    write((s) => ({ ...s, outcomeConsent: consent }));
  },
  reset() {
    write(() => empty);
  },
};
