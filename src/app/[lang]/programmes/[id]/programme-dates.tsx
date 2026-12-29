"use client";

import { DateStatusTag, SourceLine } from "@/components/evidence";
import { Icon } from "@/components/icons";
import { RemindMe } from "@/components/remind-me";
import { calendarEntry } from "@/lib/calendar";
import { confirmedDates } from "@/lib/deadlines";
import { getProgramme, localizeIntake } from "@/lib/catalog";
import { effectiveDateStatus, type DateRecord } from "@/lib/evidence";
import { formatDate } from "@/lib/format";
import { deadlineInfo } from "@/lib/matching";
import { useToday } from "@/lib/use-today";
import { useLocale, useT } from "@/i18n/client";

const dateTypeLabels: Record<DateRecord["type"], string> = {
  application_open: "Applications open",
  application_close: "Application deadline",
  document_upload: "Document deadline",
  payment: "Payment deadline",
  scholarship: "Scholarship deadline",
  housing: "Housing deadline",
  test_booking: "Test booking deadline",
  selection: "Selection",
  decision: "Decision",
  enrolment: "Enrolment",
};

/** All dates in the record. Statuses need today's date, so they appear once the page runs in the browser. */
export function ProgrammeDates({ programmeId, dates }: { programmeId: string; dates: DateRecord[] }) {
  const t = useT();
  const locale = useLocale();
  const today = useToday();
  const confirmed = new Map(confirmedDates(getProgramme(programmeId)!).map((d) => [d.id, d]));
  const isPast = (d: DateRecord) => today !== null && d.date !== null && d.date < today;
  const sorted = [...dates].sort((a, b) => Number(isPast(a)) - Number(isPast(b)) || (a.date ?? "9999").localeCompare(b.date ?? "9999"));

  return (
    <ol className="mt-5 space-y-3">
      {sorted.map((d) => {
        const past = isPast(d);
        return (
          <li key={d.id} className={`rounded-[18px] border p-5 ${past ? "border-control bg-sand/60" : "border-line"}`}>
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-plum">{t(dateTypeLabels[d.type])}</p>
                <p className={`mt-1 font-serif text-xl font-bold ${past ? "text-foreground/70" : ""}`}>{d.date ? formatDate(d.date, locale) : t("No date we can rely on")}</p>
              </div>
              {today !== null && <DateStatusTag status={effectiveDateStatus(d, today)} />}
            </div>
            <p className="mt-1 text-sm">{t(d.label)}</p>
            {d.date && (
              <p className="mt-1 text-sm text-foreground/80">
                {d.time ? t("Time: {time}", { time: d.time }) : t("Time not stated")}
                {" · "}
                {d.timezone ?? t("time zone not stated")}
              </p>
            )}
            <p className="mt-1 text-sm text-muted">{t("Start: {intake} · For: {who}", { intake: localizeIntake(d.intake, t), who: t(d.applicantCategory) })}</p>
            {past && <p className="mt-2 text-sm font-semibold">{t("This date has passed. Look for the next intake on the official page.")}</p>}
            {d.conflict && <p className="mt-2 text-sm font-semibold">{t("Official pages disagree: {conflict}", { conflict: t(d.conflict) })}</p>}
            {d.note && <p className="mt-2 text-sm text-foreground/80">{t(d.note)}</p>}
            <div className="mt-3"><SourceLine evidence={d.evidence} kind="date" /></div>
            {confirmed.has(d.id) && !past && <div className="mt-3"><RemindMe small entry={calendarEntry(confirmed.get(d.id)!, t, locale)} /></div>}
          </li>
        );
      })}
    </ol>
  );
}

/** One-line deadline for the short answer; it depends on today's date. */
export function DeadlineAnswer({ programmeId }: { programmeId: string }) {
  const t = useT();
  const locale = useLocale();
  const today = useToday();
  const programme = getProgramme(programmeId)!;
  const info = today ? deadlineInfo(programme, today, t, locale) : null;
  if (!info) return <span className="text-muted">{t("See the dates below")}</span>;
  return (
    <>
      {(info.state === "soon" || info.state === "passed") && <Icon name="alert" className="mr-1 inline h-4 w-4 align-[-3px] text-magenta" />}
      {info.text}
      {info.checkedAt && <span className="block text-xs text-muted">{t("Checked {date}", { date: formatDate(info.checkedAt, locale) })}</span>}
    </>
  );
}

/** The next application deadline, ready for the visitor's calendar. */
export function RemindNextDeadline({ programmeId }: { programmeId: string }) {
  const t = useT();
  const locale = useLocale();
  const today = useToday();
  const next = today ? confirmedDates(getProgramme(programmeId)!).filter((d) => d.kind === "application_close" && d.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0] : undefined;
  return next ? <div className="mt-5"><RemindMe entry={calendarEntry(next, t, locale)} /></div> : null;
}
