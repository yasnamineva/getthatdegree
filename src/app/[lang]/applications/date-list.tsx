"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import Link from "@/components/link";
import { deadlineKindLabels, isStaleItem, openDateReasons, timeText, type DeadlineItem, type OpenDate } from "@/lib/deadlines";
import { formatDate } from "@/lib/format";
import { useLocale, useT } from "@/i18n/client";

/** Everything the source says about one confirmed date: type, intake, group, time zone, source and check. */
export function DateFacts({ item, today }: { item: DeadlineItem; today: string | null }) {
  const t = useT();
  const locale = useLocale();
  return (
    <div className="mt-1 space-y-1 text-sm leading-[1.55]">
      {item.kind !== "step" && (
        <>
          <p className="text-foreground/80">
            {item.intake} · {t(item.applicantCategory)}
          </p>
          <p className="text-foreground/80">
            {t("Time")}: {timeText(item, t)}
          </p>
        </>
      )}
      {item.note && <p>{t(item.note)}</p>}
      <p className="text-xs text-muted">
        <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">
          {t("Official page")} ↗
        </a>
        {item.checkedAt && ` · ${t("checked {date}", { date: formatDate(item.checkedAt, locale) })}`}
      </p>
      {today && isStaleItem(item, today) && (
        <p className="font-semibold text-[#7a5616]">{t("Checked more than a month ago. Look at the official page before you rely on it.")}</p>
      )}
    </div>
  );
}

export function ConfirmedDates({ dates, today }: { dates: DeadlineItem[]; today: string | null }) {
  const t = useT();
  const locale = useLocale();
  return (
    <ul className="divide-y divide-line">
      {dates.map((d) => {
        const past = today !== null && d.date < today;
        return (
          <li key={d.id} className="grid gap-1 py-4 sm:grid-cols-[150px_1fr] sm:gap-4">
            <p className={`font-serif font-bold ${past ? "text-muted" : ""}`}>
              {formatDate(d.date, locale)}
              {past && <span className="block font-sans text-xs font-semibold">{t("Passed")}</span>}
            </p>
            <div className="min-w-0">
              <p className={`font-semibold ${past ? "text-muted" : ""}`}>
                {t(d.label)} <span className="font-normal text-muted">· {t(deadlineKindLabels[d.kind])}</span>
              </p>
              <DateFacts item={d} today={today} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function OpenDates({ dates, showProgramme = false }: { dates: OpenDate[]; showProgramme?: boolean }) {
  const t = useT();
  const locale = useLocale();
  return (
    <ul className="divide-y divide-line">
      {dates.map((d) => (
        <li key={`${d.programme.id}:${d.id}`} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="font-semibold">{t(d.label)}</p>
            {showProgramme && (
              <Link href={`/programmes/${d.programme.id}`} className="text-sm text-muted hover:text-primary">
                {programmeName(d.programme, t)} · {uniName(d.universityName, t)}
              </Link>
            )}
            <p className="mt-1 text-sm">{t(openDateReasons[d.reason])}</p>
            {d.estimate && <p className="mt-1 text-sm">{t("Estimate, not a deadline: {date}", { date: formatDate(d.estimate, locale) })}</p>}
            {d.conflict && <p className="mt-1 text-sm">{t(d.conflict)}</p>}
            {d.note && <p className="mt-1 text-sm text-foreground/80">{t(d.note)}</p>}
          </div>
          <a
            href={d.url}
            target="_blank"
            rel="noreferrer"
            aria-label={t("Check the official page: {programme}", { programme: programmeName(d.programme, t) })}
            className="shrink-0 self-start rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary hover:text-white"
          >
            {t("Check the official page")} ↗
          </a>
        </li>
      ))}
    </ul>
  );
}
