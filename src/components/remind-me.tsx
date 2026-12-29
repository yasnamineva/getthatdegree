"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/icons";
import { useT } from "@/i18n/client";
import type { CalendarEntry } from "@/lib/calendar";
import { googleCalendarUrl } from "@/lib/calendar-link";
import { toIcsEvent } from "@/lib/deadlines";
import { downloadFile } from "@/lib/download-file";
import { useToday } from "@/lib/use-today";

/** Adds one deadline to the visitor's own calendar. Needs no account; hidden once the date has passed. */
export function RemindMe({ entry, small = false }: { entry: CalendarEntry; small?: boolean }) {
  const t = useT();
  const today = useToday();
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!today || entry.date < today) return null;
  const option = "inline-flex min-h-[44px] items-center rounded-full border border-control bg-background px-5 py-2 text-[15px] font-semibold hover:border-primary hover:text-primary";
  return (
    <div className="print:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${t("Remind me")}: ${entry.title}`}
        onClick={() => setOpen(!open)}
        className={
          small
            ? "-my-1 inline-flex min-h-[32px] items-center gap-1.5 py-1 text-[15px] font-semibold text-primary underline-offset-4 hover:underline"
            : "inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 py-2 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-primary-hover"
        }
      >
        <Icon name="calendar" className="h-[18px] w-[18px]" />
        {t("Remind me")}
      </button>
      <div id={id} hidden={!open}>
        {open && (
          <>
            <p className="mt-3 flex flex-wrap gap-2.5">
              <a href={googleCalendarUrl(entry)} target="_blank" rel="noreferrer" className={option}>{t("Google Calendar")}</a>
              {entry.file ? (
                <a href={entry.file} rel="nofollow" className={option}>{t("Apple or Outlook")}</a>
              ) : (
                <button type="button" onClick={() => downloadFile("getthatdegree.ics", toIcsEvent(entry, `own-${entry.date}-${Array.from(entry.title, (c) => c.codePointAt(0)!.toString(36)).join("").slice(0, 60)}`, today))} className={option}>{t("Apple or Outlook")}</button>
              )}
            </p>
            <p className="mt-2.5 max-w-xl text-sm leading-[1.6] text-muted">
              {t("Google: choose when to be notified before you save. Apple and Outlook: the file asks for a reminder 14 days and 3 days before. The date in your calendar won't change if the university moves it.")}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
