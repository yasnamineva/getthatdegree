"use client";

import { useEffect, useId, useState } from "react";
import Link from "@/components/link";
import { useT } from "@/i18n/client";
import { useAuth } from "@/lib/auth";
import { getProgramme } from "@/lib/catalog";
import {
  decisionLabels,
  isSharing,
  listShared,
  OUTCOME_CONSENT_VERSION,
  shareOutcomes,
  sharedOutcomes,
  sharingAccess,
  sharingErrors,
  withdrawOutcomes,
  type SharedOutcome,
  type SharingErrorCode,
  type SharingResult,
} from "@/lib/outcomes";
import { studentActions, studentSync, useStudent } from "@/lib/student-store";

/** Turns sharing on: the consent is stored only once the server has the rows. */
export async function startSharing(): Promise<SharingResult> {
  const result = await shareOutcomes(sharedOutcomes(studentSync.get()));
  if (result.ok) studentActions.setOutcomeConsent({ share: true, version: OUTCOME_CONSENT_VERSION, at: new Date().toISOString() });
  return result;
}

/** Sends the current results if the student shares; does nothing otherwise. */
export async function updateShared(): Promise<SharingResult | null> {
  const state = studentSync.get();
  return isSharing(state.outcomeConsent) ? shareOutcomes(sharedOutcomes(state)) : null;
}

/** The consent text. Change OUTCOME_CONSENT_VERSION when it changes. */
export function SharingExplained() {
  const t = useT();
  return (
    <div className="space-y-3 text-sm leading-[1.6] text-foreground/80">
      <p>{t("If enough students share, we can show others how applications to a programme went. It's your choice: everything here works the same without it.")}</p>
      <div>
        <p className="font-semibold text-foreground">{t("What we copy for every result you record, now and later:")}</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          <li>{t("the programme and the year it starts")}</li>
          <li>{t("the decision and its month")}</li>
          <li>{t("your average grade as a band, such as “very good”, not the number")}</li>
          <li>{t("your type of diploma: Bulgarian, IB or foreign")}</li>
          <li>{t("your admission score, rounded")}</li>
        </ul>
      </div>
      <p>
        <strong className="text-foreground">{t("What we don't copy:")}</strong> {t("your name, email, school, city, date of birth, anything you wrote, or whether you enrolled.")}
      </p>
      <p>
        {t("The published figures are anonymous: rounded counts, and only when each group has at least 10 students. The copy behind them is not anonymous. It is linked to your account by an internal number, so that you can delete it. Other users, parents and schools can't see it.")}
      </p>
      <p>{t("You can stop any time in your account. We then delete the copy. Figures we have already published stay, because they are only counts.")}</p>
    </div>
  );
}

/** Account page: what was recorded, what is shared, and the way out. */
export function OutcomeSharing() {
  const t = useT();
  const id = useId();
  const auth = useAuth();
  const state = useStudent();
  const access = sharingAccess(auth);
  const sharing = isSharing(state.outcomeConsent);
  const [held, setHeld] = useState<SharedOutcome[] | null>(null);
  const [error, setError] = useState<SharingErrorCode | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const userId = auth.user?.id;

  useEffect(() => {
    if (!userId) return;
    let current = true;
    listShared().then((result) => {
      if (!current) return;
      if (result.ok) setHeld(result.data);
      else setError(result.code);
    });
    return () => {
      current = false;
    };
  }, [userId]);

  async function run(work: () => Promise<SharingResult | null>, done: string) {
    setBusy(true);
    setMessage("");
    const result = await work();
    setBusy(false);
    if (result && !result.ok) return setError(result.code);
    setError(null);
    if (result) setHeld(result.data);
    setMessage(done);
  }

  const stop = () =>
    run(async () => {
      const result = await withdrawOutcomes();
      // Consent is only marked as withdrawn once the rows are really gone.
      if (result.ok) studentActions.setOutcomeConsent({ share: false, version: OUTCOME_CONSENT_VERSION, at: new Date().toISOString() });
      return result;
    }, t("Sharing is off and the copy is deleted."));

  const remove = (programmeId: string) =>
    run(async () => {
      studentActions.saveOutcome(programmeId, null);
      return updateShared();
    }, t("Result removed."));

  const reports = Object.entries(state.outcomeReports);
  const key = (list: SharedOutcome[]) => JSON.stringify(list.map((o) => [o.programmeId, o.intakeYear, o.decision, o.decidedMonth, o.gradeBand, o.diplomaType, o.score]).sort());
  const behind = sharing && held !== null && key(held) !== key(sharedOutcomes(state));
  const outline = "rounded-full border border-control px-4 py-2 text-sm font-semibold hover:border-primary hover:text-primary disabled:opacity-40";

  return (
    <div>
      {reports.length === 0 ? (
        <p className="text-sm leading-[1.6] text-muted">{t("You haven't recorded any results yet. When a university answers, change the status of your application and you can add the result there.")}</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line text-sm">
          {reports.map(([programmeId, report]) => {
            const name = getProgramme(programmeId)?.name ?? programmeId;
            return (
              <li key={programmeId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="block font-semibold">{name}</span>
                  <span className="block text-muted">{t(decisionLabels[report.decision])}</span>
                </span>
                <button type="button" disabled={busy} onClick={() => remove(programmeId)} aria-label={t("Remove the result for {programme}", { programme: name })} className="font-semibold text-primary underline underline-offset-2 disabled:opacity-40">
                  {t("Remove result")}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <section aria-labelledby={`${id}-title`} className="mt-6">
        <h3 id={`${id}-title`} className="font-serif text-lg font-bold">
          {t("Anonymous figures")}
        </h3>
        <p className="mt-2 text-sm font-semibold">
          {sharing ? t("Sharing is on.") : t("Sharing is off.")}{" "}
          {held && (held.length === 1 ? t("We hold a copy of 1 result.") : t("We hold copies of {n} results.", { n: held.length }))}
        </p>
        <div className="mt-3">
          <SharingExplained />
        </div>
        {access === "blocked" && !sharing && (
          <p className="mt-4 rounded-full bg-sand px-4 py-3 text-sm">{t("You can share once your account has your date of birth. If you're under 14, a parent has to approve your account first.")}</p>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          {!sharing && access === "ok" && (
            <button type="button" disabled={busy} onClick={() => run(startSharing, t("Sharing is on. Thank you."))} className={outline}>
              {t("Add my results to the anonymous figures")}
            </button>
          )}
          {behind && access === "ok" && (
            <button type="button" disabled={busy} onClick={() => run(updateShared, t("The copy is up to date."))} className={outline}>
              {t("Update the copy with my latest results")}
            </button>
          )}
          {(sharing || Boolean(held?.length)) && (
            <button type="button" disabled={busy} onClick={stop} className="rounded-full border border-magenta/60 px-4 py-2 text-sm font-semibold text-magenta hover:bg-magenta/5 disabled:opacity-40">
              {t("Stop sharing and delete the copy")}
            </button>
          )}
        </div>
        <p role={error ? "alert" : "status"} className={`text-sm font-semibold ${error || message ? "mt-3" : ""} ${error ? "text-magenta" : "text-primary"}`}>
          {error ? t(sharingErrors[error]) : message}
        </p>
      </section>
    </div>
  );
}

/** Where the result goes, and the opt-in when it is possible. Used inside the result form. */
export function SharingChoice({ checked, onChange }: { checked: boolean; onChange: (share: boolean) => void }) {
  const t = useT();
  const auth = useAuth();
  const state = useStudent();
  const access = sharingAccess(auth);
  const box = "mt-6 rounded-[18px] bg-sand p-4 text-sm leading-[1.6]";

  if (!auth.ready) return null;
  if (access === "browser_only" || access === "signed_out") return <p className={box}>{t("This stays in this browser. Nothing is sent to us.")}</p>;
  if (access === "blocked")
    return <p className={box}>{t("This stays in this browser for now, because your account can't store data yet. Nothing is sent to us.")}</p>;

  const stored = t("We save this in your account with the rest of your plan. A parent you linked and your school's counsellors, if you joined a school, can see your plan.");
  if (isSharing(state.outcomeConsent))
    return (
      <p className={box}>
        {stored} {t("You share your results for the anonymous figures, so a copy of this one is added too.")}{" "}
        <Link href="/account" className="font-semibold text-primary underline underline-offset-2">
          {t("Change this in your account")}
        </Link>
      </p>
    );
  return (
    <div className={box}>
      <p>{stored}</p>
      <label className="mt-4 flex cursor-pointer items-start gap-3 border-t border-line pt-4">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
        <span className="font-semibold">{t("Add my results to the anonymous figures")} {t("(optional)")}</span>
      </label>
      <div className="mt-3">
        <SharingExplained />
      </div>
    </div>
  );
}
