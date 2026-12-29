"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import { useState } from "react";
import { OutcomeDialog } from "@/components/outcome-form";
import { useT } from "@/i18n/client";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { awaitingResult } from "@/lib/outcomes";
import { useHydrated, useStudent } from "@/lib/student-store";
import { useToday } from "@/lib/use-today";

/** Asks about applications that should have an answer by now. Shows nothing when there are none. */
export function OutcomePrompt() {
  const t = useT();
  const hydrated = useHydrated();
  const state = useStudent();
  const today = useToday();
  const [open, setOpen] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);

  const waiting = hydrated && today && !hidden ? awaitingResult(state, today) : [];
  // The dialog outlives its row: saving takes the application off this list.
  const dialog = open && <OutcomeDialog programmeId={open} onClose={() => setOpen(null)} />;
  if (!waiting.length) return dialog || null;

  return (
    <section aria-labelledby="outcome-prompt-title" className="rounded-[18px] border border-line bg-background p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 id="outcome-prompt-title" className="font-serif text-xl font-bold">
          {t("Did you hear back?")}
        </h2>
        <button type="button" onClick={() => setHidden(true)} className="text-sm font-semibold text-muted underline underline-offset-2 hover:text-primary">
          {t("Hide for now")}
        </button>
      </div>
      <p className="mt-1 text-sm text-muted">{t("The usual time for an answer has passed. If you like, note what happened. It takes a minute.")}</p>
      <ul className="mt-4 divide-y divide-line">
        {waiting.map((a) => {
          const p = getProgramme(a.programmeId)!;
          return (
            <li key={a.programmeId} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="block font-semibold">{programmeName(p, t)}</span>
                <span className="block text-sm text-muted">{uniName(getUniversity(p.universityId).name, t)}</span>
              </span>
              <button
                type="button"
                onClick={() => setOpen(a.programmeId)}
                aria-label={t("Add the result for {programme}", { programme: programmeName(p, t) })}
                className="rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary hover:text-white"
              >
                {t("Add the result")}
              </button>
            </li>
          );
        })}
      </ul>
      {dialog}
    </section>
  );
}
