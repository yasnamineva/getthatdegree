"use client";

import { programmeName } from "@/lib/programme-name";
import { useEffect, useId, useRef, useState } from "react";
import { inputClass, labelClass, selectClass } from "@/components/form";
import { SharingChoice, startSharing, updateShared } from "@/components/outcome-sharing";
import { useLocale, useT } from "@/i18n/client";
import { useAuth } from "@/lib/auth";
import { getProgramme } from "@/lib/catalog";
import { formatMonth } from "@/lib/format";
import { asksForScore, decisionFor, decisionLabels, outcomeDecisions, sharingAccess, sharingErrors, statusFor, type OutcomeDecision, type SharingResult } from "@/lib/outcomes";
import { studentActions, useStudent } from "@/lib/student-store";
import { useToday } from "@/lib/use-today";

/** This month and the 17 before it, newest first, as YYYY-MM. */
function recentMonths(today: string) {
  const [year, month] = today.split("-").map(Number);
  return Array.from({ length: 18 }, (_, i) => new Date(Date.UTC(year, month - 1 - i, 1)).toISOString().slice(0, 7));
}

/** Optional form for what a university answered. */
export function OutcomeDialog({ programmeId, onClose }: { programmeId: string; onClose: () => void }) {
  const t = useT();
  const locale = useLocale();
  const today = useToday();
  const state = useStudent();
  const canShare = sharingAccess(useAuth()) === "ok";
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const programme = getProgramme(programmeId);
  const application = state.applications.find((a) => a.programmeId === programmeId);
  const report = state.outcomeReports[programmeId];

  // The status is what the student changed last, so it wins over an older report.
  const [decision, setDecision] = useState<OutcomeDecision | "">(() => (application && decisionFor(application)) ?? report?.decision ?? "");
  const [month, setMonth] = useState(report?.decidedMonth ?? "");
  const [score, setScore] = useState(report?.score?.toString() ?? "");
  const [enrolled, setEnrolled] = useState(() => (application?.status === "enrolled" || report?.enrolled ? "yes" : report?.enrolled === false ? "no" : ""));
  const [share, setShare] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  if (!programme || !today) return null;
  const withScore = asksForScore(programme);
  const offered = decision === "offer" || decision === "conditional_offer";
  const monthOptions = [...new Set([...recentMonths(today), ...(month ? [month] : [])])];

  async function finish(result: Promise<SharingResult | null>, saved: string) {
    setBusy(true);
    const sent = await result;
    setBusy(false);
    if (!sent || sent.ok) return onClose();
    setProblem(`${saved} ${t(sharingErrors[sent.code])}`);
  }

  // Without an account that may share, nothing leaves the browser.
  const sync = async (start: boolean) => (!canShare ? null : start ? startSharing() : updateShared());

  function save() {
    if (!decision) return;
    const points = Number(score.replace(",", "."));
    const next = {
      decision,
      ...(month && decision !== "no_reply" && { decidedMonth: month }),
      ...(offered && enrolled && { enrolled: enrolled === "yes" }),
      ...(withScore && score && points > 0 && points <= 1000 && { score: points }),
      intake: report?.intake ?? application?.intake ?? programme!.intake,
      reportedAt: new Date().toISOString(),
    };
    studentActions.saveOutcome(programmeId, next);
    const target = application && statusFor(next, application);
    if (target) studentActions.setStatus(programmeId, target.status, { outcome: target.outcome });
    finish(sync(share), t("Your result is saved, but we couldn't update the copy for the anonymous figures."));
  }

  function remove() {
    studentActions.saveOutcome(programmeId, null);
    finish(sync(false), t("Your result is removed here, but we couldn't delete its copy for the anonymous figures. Open your account and try again there."));
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      className="m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-lg overflow-y-auto rounded-[18px] border border-line bg-background p-0 text-foreground backdrop:bg-navy/50"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="p-6 text-left sm:p-8"
      >
        <h2 id={`${id}-title`} className="font-serif text-2xl font-bold">
          {t("What did the university answer?")}
        </h2>
        <p className="mt-2 text-sm font-semibold">{programmeName(programme, t)}</p>
        <p className="mt-1 text-sm leading-[1.6] text-foreground/80">{t("Optional, for your own records. Fill in only what you want.")}</p>

        <div className="mt-6 space-y-5">
          <label className="block">
            <span className={labelClass}>{t("Decision")}</span>
            <select required value={decision} onChange={(e) => setDecision(e.target.value as OutcomeDecision | "")} className={selectClass}>
              <option value="">{t("Choose")}</option>
              {outcomeDecisions.map((d) => (
                <option key={d} value={d}>
                  {t(decisionLabels[d])}
                </option>
              ))}
            </select>
          </label>
          {decision !== "" && decision !== "no_reply" && (
            <label className="block">
              <span className={labelClass}>{t("Month of the decision (optional)")}</span>
              <select value={month} onChange={(e) => setMonth(e.target.value)} className={selectClass}>
                <option value="">{t("Not specified")}</option>
                {monthOptions.map((m) => (
                  <option key={m} value={m}>
                    {formatMonth(`${m}-01`, locale)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {withScore && (
            <label className="block">
              <span className={labelClass}>{t("Your final admission score (optional)")}</span>
              <input type="number" inputMode="decimal" min={1} max={1000} step="any" value={score} onChange={(e) => setScore(e.target.value)} className={inputClass} autoComplete="off" />
            </label>
          )}
          {offered && (
            <label className="block">
              <span className={labelClass}>{t("Did you enrol? (optional)")}</span>
              <select value={enrolled} onChange={(e) => setEnrolled(e.target.value)} className={selectClass}>
                <option value="">{t("Not decided yet")}</option>
                <option value="yes">{t("Yes, I enrolled")}</option>
                <option value="no">{t("No, I didn't enrol")}</option>
              </select>
            </label>
          )}
        </div>

        <SharingChoice checked={share} onChange={setShare} />

        {problem && (
          <p role="alert" className="mt-4 text-sm font-semibold text-magenta">
            {problem}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          {report && (
            <button type="button" disabled={busy} onClick={remove} className="mr-auto h-11 font-semibold text-magenta underline underline-offset-2 disabled:opacity-40">
              {t("Remove result")}
            </button>
          )}
          <button type="button" onClick={onClose} className="h-11 rounded-[18px] px-4 font-semibold text-muted hover:text-primary">
            {problem ? t("Close") : t("Not now")}
          </button>
          <button type="submit" disabled={busy || !decision} className="h-11 rounded-[18px] bg-primary px-5 font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-line disabled:text-muted">
            {busy ? t("Saving…") : t("Save")}
          </button>
        </div>
      </form>
    </dialog>
  );
}
