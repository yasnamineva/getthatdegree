"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import { useState } from "react";
import Link from "@/components/link";
import { MyScholarships } from "@/components/my-scholarships";
import { RemindMe } from "@/components/remind-me";
import { downloadCalendar, RemindersPanel } from "@/components/reminders-panel";
import { programmes } from "@/lib/catalog";
import { datesToConfirm, deadlineHref, deadlineKindLabels, deadlinesFor, type DeadlineItem } from "@/lib/deadlines";
import { calendarEntry } from "@/lib/calendar";
import { myDates, myProgrammes } from "@/lib/my-dates";
import { daysBetween, formatDate, formatMonth } from "@/lib/format";
import { useHydrated, useStudent } from "@/lib/student-store";
import { useLocale, useT } from "@/i18n/client";
import type { Locale } from "@/i18n/config";
import { useToday } from "@/lib/use-today";
import { DateFacts, OpenDates } from "../applications/date-list";

/** Three-letter month for the date badge ("Jan", "яну"). */
function shortMonth(iso: string, locale: string) {
  const long = new Intl.DateTimeFormat(locale === "bg" ? "bg-BG" : "en-GB", { month: locale === "bg" ? "long" : "short", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
  return locale === "bg" ? long.slice(0, 3) : long;
}

const kindStyle = (kind: DeadlineItem["kind"]) =>
  kind === "application_close"
    ? "bg-primary text-white"
    : kind === "test_booking" || kind === "selection"
        ? "bg-plum/10 text-plum"
        : kind === "scholarship" || kind === "payment"
          ? "bg-amber/20 text-[#7a5616]"
          : "bg-sand text-foreground";

const FIRST_OPEN = 8;

export function DeadlineCalendar() {
  const hydrated = useHydrated();
  const state = useStudent();
  const { applications } = state;
  const today = useToday();
  const t = useT();
  const locale = useLocale();
  const [view, setView] = useState<"mine" | "all">("mine");
  const [showPast, setShowPast] = useState(false);
  const [showTasks, setShowTasks] = useState(true);
  const [allOpen, setAllOpen] = useState(false);

  if (!hydrated || !today) return <div className="h-[420px] animate-pulse rounded-[18px] bg-sand" />;

  const mine = myProgrammes(state);
  const personal = myDates(state, today, t);
  const nothingMine = mine.length + state.savedScholarships.length + personal.length === 0;
  const activeView = nothingMine ? "all" : view;
  const ids = activeView === "mine" ? mine : programmes.map((p) => p.id);
  const everything = activeView === "mine" ? personal.filter((d) => showTasks || d.kind !== "task") : deadlinesFor(ids);
  const items = everything.filter((d) => d.date >= today);
  const past = everything.filter((d) => d.date < today && d.kind !== "task").reverse();
  const open = datesToConfirm(ids, today);

  return (
    <div className="space-y-16">
      <div>
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex rounded-[18px] border border-line" role="group" aria-label={t("Which programmes")}>
            {(["mine", "all"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={activeView === v}
                disabled={v === "mine" && nothingMine}
                onClick={() => setView(v)}
                className={`rounded-full px-4 py-2 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${activeView === v ? "bg-primary text-white" : "hover:text-primary"}`}
              >
                {v === "mine" ? t("My plan ({n})", { n: mine.length + state.savedScholarships.length }) : t("All programmes")}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {activeView === "mine" && applications.length > 0 && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={showTasks} onChange={(e) => setShowTasks(e.target.checked)} className="h-4 w-4 accent-primary" />
                {t("Include suggested dates for my tasks")}
              </label>
            )}
            <button
              type="button"
              onClick={() => downloadCalendar(items, today, t)}
              disabled={items.length === 0}
              className="rounded-full border border-primary px-4 py-2 text-base font-semibold text-primary hover:bg-primary hover:text-white disabled:opacity-40"
            >
              {t("Download calendar file (.ics)")}
            </button>
          </div>
        </div>

        {nothingMine && (
          <p className="mb-8 text-sm text-muted">
            {t("You haven't shortlisted any programmes yet, so dates for all programmes are shown.")}{" "}
            <Link href="/universities" className="text-primary underline underline-offset-2">
              {t("Browse programmes")}
            </Link>
          </p>
        )}

        {items.length === 0 ? (
          <p className="rounded-full border border-dashed border-control p-10 text-center text-muted">
            {t("No confirmed upcoming dates. Check the list below for dates still to confirm.")}
          </p>
        ) : (
          <Months items={items} today={today} locale={locale} />
        )}

        {past.length > 0 && (
          <div className="mt-10">
            <button type="button" aria-expanded={showPast} onClick={() => setShowPast(!showPast)} className="text-sm font-semibold text-muted hover:text-primary">
              {showPast ? t("Hide dates that have passed") : t("Show dates that have passed ({n})", { n: past.length })}
            </button>
            {showPast && (
              <div className="mt-6">
                <Months items={past} today={today} locale={locale} />
              </div>
            )}
          </div>
        )}
      </div>

      <MyScholarships />

      {open.length > 0 && (
        <section aria-labelledby="open-dates">
          <h2 id="open-dates" className="font-serif text-[28px] font-semibold leading-[1.3]">
            {t("Dates still to confirm")} <span className="text-muted">({open.length})</span>
          </h2>
          <p className="mt-2 max-w-2xl text-muted">{t("We don't have a confirmed date for these, so they aren't in your calendar. Look them up on the official page.")}</p>
          <div className="mt-5 rounded-[18px] border border-line px-5 py-1 sm:px-6">
            <OpenDates dates={allOpen ? open : open.slice(0, FIRST_OPEN)} showProgramme />
          </div>
          {open.length > FIRST_OPEN && (
            <button type="button" aria-expanded={allOpen} onClick={() => setAllOpen(!allOpen)} className="mt-4 text-sm font-semibold text-primary hover:text-primary-hover">
              {allOpen ? t("Show fewer") : t("Show all {n}", { n: open.length })}
            </button>
          )}
        </section>
      )}

      {mine.length > 0 && <RemindersPanel programmeIds={mine} />}
    </div>
  );
}

/** Suggested tasks for one programme and day become one row, so official dates stand out. */
function groupTasks(list: DeadlineItem[]): (DeadlineItem | DeadlineItem[])[] {
  const groups = new Map<string, DeadlineItem[]>();
  const rows: (DeadlineItem | DeadlineItem[])[] = [];
  for (const item of list) {
    if (item.kind !== "task") {
      rows.push(item);
      continue;
    }
    const key = `${item.date}:${item.programme.id}`;
    const group = groups.get(key);
    if (group) group.push(item);
    else {
      const started = [item];
      groups.set(key, started);
      rows.push(started);
    }
  }
  return rows;
}

function SuggestedTasks({ tasks }: { tasks: DeadlineItem[] }) {
  const t = useT();
  const locale = useLocale();
  const [{ programme, universityName, date }] = tasks;
  const day = formatDate(date, locale);
  return (
    <li className="py-2 pl-[68px] sm:pl-20">
      <details className="rounded-[18px] border border-dashed border-control px-4 py-2 text-sm">
        <summary className="cursor-pointer text-foreground/80 hover:text-primary">
          <span className="font-semibold">{tasks.length === 1 ? t("1 task suggested for {date}", { date: day }) : t("{n} tasks suggested for {date}", { n: tasks.length, date: day })}</span>{" "}
          <span className="text-muted">
            · {programmeName(programme, t)}, {uniName(universityName, t)}
          </span>
        </summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {tasks.map((task) => (
            <li key={task.id}>{task.label}</li>
          ))}
        </ul>
        <p className="mt-2 text-muted">{t("Our suggestion, not an official deadline.")}</p>
        <Link href={`/applications/${programme.id}`} className="mt-1 inline-block font-semibold text-primary underline underline-offset-2">
          {t("Open application workspace")}
        </Link>
      </details>
    </li>
  );
}

function Months({ items, today, locale }: { items: DeadlineItem[]; today: string; locale: Locale }) {
  const t = useT();
  const byMonth = new Map<string, DeadlineItem[]>();
  for (const item of items) {
    const key = item.date.slice(0, 7);
    byMonth.set(key, [...(byMonth.get(key) ?? []), item]);
  }
  return (
    <div className="space-y-12">
      {[...byMonth].map(([month, list]) => (
        <section key={month} className="grid gap-4 md:grid-cols-[180px_1fr]">
          <h2 className="font-serif text-lg font-bold text-primary md:sticky md:top-24 md:self-start">{formatMonth(`${month}-01`, locale)}</h2>
          <ul className="divide-y divide-line border-y border-line">
            {groupTasks(list).map((d) => {
              if (Array.isArray(d)) return <SuggestedTasks key={`${d[0].programme.id}-${d[0].date}`} tasks={d} />;
              const days = daysBetween(today, d.date);
              return (
                <li key={`${d.programme.id}-${d.id}`} className="grid grid-cols-[52px_1fr] gap-4 py-4 sm:grid-cols-[64px_1fr]">
                  <div className="text-center">
                    <p className="font-serif text-2xl font-bold leading-none">{Number(d.date.slice(8))}</p>
                    <p className="mt-1 text-xs font-semibold text-muted">{shortMonth(d.date, locale)}</p>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-[6px] px-2 py-0.5 text-xs font-semibold ${kindStyle(d.kind)}`}>{t(deadlineKindLabels[d.kind])}</span>
                      {days < 0 ? (
                        <span className="text-xs font-semibold text-muted">{t("Passed")}</span>
                      ) : (
                        days <= 30 && <span className="text-xs font-semibold text-plum">{days === 0 ? t("Today") : days === 1 ? t("In 1 day") : t("In {n} days", { n: days })}</span>
                      )}
                    </div>
                    <p className="mt-1.5 font-semibold">{d.kind === "own" ? d.label : t(d.label)}</p>
                    <Link href={deadlineHref(d)} className="text-sm text-muted hover:text-primary">
                      {d.kind === "own" ? t("From your profile") : [t(d.programme.name), d.programme.name === "At your school" ? "" : uniName(d.universityName, t)].filter(Boolean).join(" · ")}
                    </Link>
                    {d.kind !== "own" && <DateFacts item={d} today={today} />}
                    <div className="mt-1.5"><RemindMe small entry={calendarEntry(d, t, locale)} /></div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
