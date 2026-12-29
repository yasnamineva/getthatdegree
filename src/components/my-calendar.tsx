"use client";

import { useState } from "react";
import Link from "@/components/link";
import { RemindMe } from "@/components/remind-me";
import { downloadCalendar } from "@/components/reminders-panel";
import { useLocale, useT } from "@/i18n/client";
import { calendarEntry } from "@/lib/calendar";
import { deadlineHref } from "@/lib/deadlines";
import { daysBetween, formatDate } from "@/lib/format";
import { myDates } from "@/lib/my-dates";
import { useStudent } from "@/lib/student-store";
import { uniName } from "@/lib/university-name";
import { useToday } from "@/lib/use-today";

const SHOWN = 5;

/** The student's own calendar in their profile: see the dates here, or put one or all of them in a phone calendar. */
export function MyCalendar() {
  const t = useT();
  const locale = useLocale();
  const state = useStudent();
  const today = useToday();
  const [all, setAll] = useState(false);
  if (!today) return <div className="h-40 animate-pulse rounded-[12px] bg-sand" />;

  // Our suggested dates stay on the full calendar page.
  const dates = myDates(state, today, t).filter((d) => d.date >= today && d.kind !== "task");
  if (dates.length === 0) {
    return (
      <p className="leading-[1.65] text-muted">
        {t("No dates yet. Save a programme or a scholarship, choose your grade, or add an exam with its date below. They'll appear here.")}{" "}
        <Link href="/universities" className="font-semibold text-primary underline underline-offset-2">{t("Browse programmes")}</Link>
      </p>
    );
  }

  return (
    <>
      <ul className="divide-y divide-line border-y border-line">
        {(all ? dates : dates.slice(0, SHOWN)).map((d) => {
          const days = daysBetween(today, d.date);
          const own = d.kind === "own";
          return (
            <li key={`${d.programme.id}-${d.id}`} className="grid gap-1 py-4 sm:grid-cols-[150px_1fr] sm:gap-5">
              <div>
                <p className="font-serif font-bold">{formatDate(d.date, locale)}</p>
                <p className="text-sm text-muted">{days === 0 ? t("Today") : days === 1 ? t("In 1 day") : t("In {n} days", { n: days })}</p>
              </div>
              <div className="min-w-0">
                <p className="font-semibold">{own ? d.label : t(d.label)}</p>
                {own ? (
                  <p className="text-sm text-muted">{t("From your exams below")}</p>
                ) : (
                  <Link href={deadlineHref(d)} className="text-sm text-muted hover:text-primary">{[t(d.programme.name), d.programme.name === "At your school" ? "" : uniName(d.universityName, t)].filter(Boolean).join(" · ")}</Link>
                )}
                <div className="mt-1.5"><RemindMe small entry={calendarEntry(d, t, locale)} /></div>
              </div>
            </li>
          );
        })}
      </ul>
      {dates.length > SHOWN && (
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-4 text-sm font-semibold text-primary hover:text-primary-hover">
          {all ? t("Show fewer") : t("Show all {n}", { n: dates.length })}
        </button>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={() => downloadCalendar(dates, today, t)} className="min-h-[44px] rounded-full bg-primary px-5 py-2 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-primary-hover">
          {t("Add all to my calendar")}
        </button>
        <Link href="/deadlines" className="font-semibold text-primary underline underline-offset-2">{t("Open the full calendar")}</Link>
      </div>
      <p className="mt-3 max-w-xl text-sm leading-[1.6] text-muted">
        {t("You get one file. Open it with Apple Calendar or Outlook, or import it in Google Calendar on a computer. If a date changes here, the one in your calendar stays the same, so download the file again.")}
      </p>
    </>
  );
}
