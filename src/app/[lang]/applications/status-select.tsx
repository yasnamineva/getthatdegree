"use client";

import { programmeName } from "@/lib/programme-name";
import { useEffect, useId, useRef, useState } from "react";
import { inputClass, labelClass } from "@/components/form";
import { Icon } from "@/components/icons";
import { OutcomeDialog } from "@/components/outcome-form";
import { useT } from "@/i18n/client";
import {
  applicationStatuses,
  applicationStatusLabels,
  needsSubmissionConfirmation,
  outcomeLabels,
  outcomesFor,
  type ApplicationOutcome,
} from "@/lib/application-status";
import { getProgramme } from "@/lib/catalog";
import { decisionFor } from "@/lib/outcomes";
import { studentActions, useStudent, type Application } from "@/lib/student-store";
import { officialPortal } from "@/lib/tasks";
import type { ApplicationStatus } from "@/lib/types";
import { shiftYears } from "@/lib/limits";
import { useToday } from "@/lib/use-today";

type Target = { status: ApplicationStatus; outcome?: ApplicationOutcome };

/**
 * Changes a status, asking for the student's confirmation when it means "I sent it",
 * and offers the optional result form when the change is a decision. Pass `onDecision`
 * when the change can take this component off the page, and show OutcomeDialog there.
 */
export function useStatusChange(application: Application, onDecision?: (programmeId: string) => void) {
  const state = useStudent();
  const [pending, setPending] = useState<Target | null>(null);
  const [reporting, setReporting] = useState(false);
  const { programmeId } = application;

  const offerForm = (target: Target) => {
    const decision = decisionFor(target);
    const report = state.outcomeReports[programmeId];
    // Refining the detail of the same decision shouldn't bring the form back.
    const isNew = target.status !== application.status || decisionFor(application) === null || (report && report.decision !== decision);
    if (!decision || !isNew) return;
    if (onDecision) onDecision(programmeId);
    else setReporting(true);
  };
  const change = (status: ApplicationStatus, outcome?: ApplicationOutcome) => {
    if (needsSubmissionConfirmation(application, status)) return setPending({ status, outcome });
    studentActions.setStatus(programmeId, status, { outcome });
    offerForm({ status, outcome });
  };
  const dialog = pending ? (
    <SubmissionDialog application={application} target={pending} onRecorded={() => offerForm(pending)} onClose={() => setPending(null)} />
  ) : reporting ? (
    <OutcomeDialog programmeId={programmeId} onClose={() => setReporting(false)} />
  ) : null;
  return {
    change,
    dialog,
    askSubmission: (target: Target = { status: "submitted" }) => setPending(target),
    askResult: () => (onDecision ? onDecision(programmeId) : setReporting(true)),
  };
}

export function StatusSelect({ application, hideLabel = false, onDecision }: { application: Application; hideLabel?: boolean; onDecision?: (programmeId: string) => void }) {
  const t = useT();
  const id = useId();
  const { outcomeReports } = useStudent();
  const { change, dialog, askResult } = useStatusChange(application, onDecision);
  const outcomes = outcomesFor[application.status];
  const select = "select h-11 w-full rounded-[12px] border border-control bg-background px-3 pr-9 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
  const label = hideLabel ? "sr-only" : "mb-1 block text-sm font-semibold text-muted";

  return (
    <div className="flex w-full flex-wrap gap-3 sm:w-auto">
      <div className="w-full sm:w-52">
        <label htmlFor={id} className={label}>
          {t("Status")}
        </label>
        <select id={id} value={application.status} onChange={(e) => change(e.target.value as ApplicationStatus)} className={select}>
          {applicationStatuses.map((s) => (
            <option key={s} value={s}>
              {t(applicationStatusLabels[s])}
            </option>
          ))}
        </select>
      </div>
      {outcomes && (
        <div className="w-full sm:w-52">
          <label htmlFor={`${id}-detail`} className={label}>
            {t("Detail")}
          </label>
          <select
            id={`${id}-detail`}
            value={application.outcome ?? ""}
            onChange={(e) => change(application.status, (e.target.value || undefined) as ApplicationOutcome | undefined)}
            className={select}
          >
            <option value="">{t("Not specified")}</option>
            {outcomes.map((o) => (
              <option key={o} value={o}>
                {t(outcomeLabels[o])}
              </option>
            ))}
          </select>
        </div>
      )}
      {decisionFor(application) && (
        <button type="button" onClick={askResult} className="w-full text-left text-sm font-semibold text-primary underline underline-offset-2">
          {outcomeReports[application.programmeId] ? t("Edit your result") : t("Add your result (optional)")}
        </button>
      )}
      {dialog}
    </div>
  );
}

function SubmissionDialog({ application, target, onRecorded, onClose }: { application: Application; target: Target; onRecorded: () => void; onClose: () => void }) {
  const t = useT();
  const today = useToday();
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [date, setDate] = useState(application.submission?.submittedOn ?? "");
  const [reference, setReference] = useState(application.submission?.reference ?? "");
  const programme = getProgramme(application.programmeId);
  const portal = programme && officialPortal(programme);
  const valid = confirmed && date !== "" && today !== null && date <= today;

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      className="m-auto w-[calc(100%-32px)] max-w-lg rounded-[18px] border border-line bg-background p-0 text-foreground backdrop:bg-navy/50"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          studentActions.setStatus(application.programmeId, target.status, {
            outcome: target.outcome,
            submission: { submittedOn: date, ...(reference.trim() && { reference: reference.trim() }) },
          });
          onRecorded();
          onClose();
        }}
        className="p-6 text-left sm:p-8"
      >
        <h2 id={`${id}-title`} className="font-serif text-2xl font-bold">
          {t("Did you submit this application?")}
        </h2>
        <p className="mt-2 text-sm leading-[1.6] text-foreground/80">
          {t("GetThatDegree doesn't send applications to universities. You submit it yourself in the official portal. Here you only record that you did.")}
        </p>
        {programme && <p className="mt-3 text-sm font-semibold">{programmeName(programme, t)}</p>}
        {portal && (
          <a href={portal.url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-semibold text-primary underline underline-offset-2">
            {portal.name ? t("Open {portal}", { portal: portal.name }) : t("Open the university's official page")} ↗
          </a>
        )}
        <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-[18px] border border-control p-4 text-sm">
          <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
          <span className="font-semibold">{t("Yes, I submitted it myself in the official portal.")}</span>
        </label>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label>
            <span className={labelClass}>{t("Date you submitted it")}</span>
            <input type="date" required min={today ? shiftYears(today, -2) : undefined} max={today ?? undefined} value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
          </label>
          <label>
            <span className={labelClass}>{t("Reference number (optional)")}</span>
            <input value={reference} maxLength={80} onChange={(e) => setReference(e.target.value)} className={inputClass} autoComplete="off" />
          </label>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="h-11 rounded-[18px] px-4 font-semibold text-muted hover:text-primary">
            {t("Not yet")}
          </button>
          <button type="submit" disabled={!valid} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-line disabled:text-muted">
            <Icon name="check" className="h-4 w-4" /> {t("Record it")}
          </button>
        </div>
      </form>
    </dialog>
  );
}
