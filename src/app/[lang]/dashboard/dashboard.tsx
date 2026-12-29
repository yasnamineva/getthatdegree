"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import Link from "@/components/link";
import { Guardrails } from "@/components/guardrails";
import { InstallApp } from "@/components/install-app";
import { MyScholarships } from "@/components/my-scholarships";
import { OutcomePrompt } from "@/components/outcome-prompt";
import { Photo } from "@/components/photo";
import { Button } from "@/components/ui";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { datesToConfirm, deadlineKindLabels, deadlinesFor, scholarshipDeadlines } from "@/lib/deadlines";
import { daysBetween, formatDate } from "@/lib/format";
import { guardrails } from "@/lib/guardrails";
import { getPackage } from "@/lib/packages";
import {
  canStartApplication,
  countriesAbroad,
  studentActions,
  useHydrated,
  useStudent,
  type Application,
} from "@/lib/student-store";
import { overdue, progress, tasksFor, thisWeek } from "@/lib/tasks";
import { useLocale, useT } from "@/i18n/client";
import { useToday } from "@/lib/use-today";
import { StatusSelect } from "../applications/status-select";
import { TaskList } from "../applications/task-list";
import { Journey } from "./journey";
import { ParentSuggestions } from "./parent-suggestions";
import { StrengthPanel } from "./strength-panel";
import { BalancePanel } from "./balance-panel";

const cardClass = "rounded-[18px] border border-line bg-background p-6";

export function Dashboard() {
  const hydrated = useHydrated();
  const state = useStudent();
  const today = useToday();
  const t = useT();
  const locale = useLocale();

  if (!hydrated) return <p className="py-20 text-center text-muted">{t("Loading your workspace…")}</p>;

  if (!state.profile) {
    return (
      <div className="grid overflow-hidden rounded-[26px] bg-background md:grid-cols-2">
        <div className="order-2 self-center p-7 md:order-1 md:p-12">
          <h1 className="font-serif text-[30px] font-semibold leading-[1.15] md:text-[40px]">{t("No profile yet")}</h1>
          <p className="mt-4 text-lg leading-[1.55] text-muted">{t("Create a free profile to get your application workspace, shortlist and calendar.")}</p>
          <div className="mt-8"><Button href="/signup">{t("Create free profile")}</Button></div>
        </div>
        <Photo id="student-library-laptop" eager sizes="(min-width: 768px) 590px, 100vw" className="order-1 h-60 md:order-2 md:h-[440px]" />
      </div>
    );
  }

  const pkg = getPackage(state.packageId);
  const abroad = countriesAbroad(state);
  const shortlistOnly = state.shortlist.filter((id) => !state.applications.some((a) => a.programmeId === id));
  const mine = [...new Set([...state.shortlist, ...state.applications.map((a) => a.programmeId)])];
  const toConfirm = today ? datesToConfirm(mine, today).length : 0;
  const firstName = state.profile.name.trim().split(" ")[0];
  const upcoming = [...deadlinesFor(mine), ...scholarshipDeadlines(state.savedScholarships)]
    .filter((d) => !today || d.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6);

  return (
    <div className="space-y-10">
      <div className="navy-band grid overflow-hidden rounded-[26px] text-white md:grid-cols-[minmax(0,1fr)_minmax(0,42%)]">
        <div className="self-center p-7 md:p-10">
          <h1 className="font-serif text-3xl font-semibold md:text-4xl">{firstName ? t("Hi, {name}", { name: firstName }) : t("Hi")}</h1>
          <p className="mt-3 text-white/80">
            {state.profile.level === "bachelor" ? t("Bachelor") : t("Master")}
            {state.profile.field && ` · ${state.profile.field.split(", ").map((f) => t(f)).join(", ")}`}
            {state.profile.intake && ` · ${t("Intake {year}", { year: state.profile.intake })}`}
          </p>
          <div className="mt-7"><Button href="/wizard" variant="light">{t("Find programmes")}</Button></div>
        </div>
        <Photo id="student-library-laptop" eager sizes="(min-width: 768px) 500px, 100vw" className="hidden md:block md:min-h-[260px]" />
      </div>

      <Journey state={state} />

      {today && <Guardrails items={guardrails(state, today)} />}

      <OutcomePrompt />

      {today && <StrengthPanel state={state} today={today} />}

      {today && <BalancePanel state={state} today={today} />}

      <ParentSuggestions />

      <MyScholarships />

      <InstallApp />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className={`${cardClass} min-w-0 md:col-span-1`}>
          <h2 className="text-sm font-semibold text-muted">{t("Package")}</h2>
          <p className="mt-2 font-serif text-2xl font-bold">{t(pkg.name)}</p>
          <p className="text-sm text-muted">{t(pkg.scope)}</p>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt>{t("Applications")}</dt>
              <dd className="font-bold">{state.applications.length}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>{t("Countries abroad")}</dt>
              <dd className="text-right font-bold">{abroad.map((c) => t(c)).join(", ") || t("None yet")}</dd>
            </div>
          </dl>
          {pkg.id !== "guided" && (
            <Link href="/packages" className="mt-5 inline-block text-sm text-primary underline underline-offset-2">
              {pkg.id === "free" ? t("See packages") : t("Upgrade")}
            </Link>
          )}
        </div>

        <div className={`${cardClass} min-w-0 md:col-span-2`}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted">{t("Upcoming deadlines")}</h2>
            <Link href="/deadlines" className="text-sm font-semibold text-primary hover:text-primary-hover">{t("Calendar")} →</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{mine.length ? t("No confirmed upcoming dates for your programmes yet.") : t("Shortlist programmes to see their deadlines here.")}</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {upcoming.map((d) => {
                const days = today ? daysBetween(today, d.date) : null;
                return (
                  <li key={`${d.programme.id}-${d.id}`} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{t(d.label)}</p>
                      <p className="truncate text-muted">{t(d.programme.name)}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-serif font-bold">{formatDate(d.date, locale)}</p>
                      <p className="text-xs text-muted">
                        {t(deadlineKindLabels[d.kind])}
                        {days !== null ? ` · ${days === 1 ? t("1 day") : t("{n} days", { n: days })}` : ""}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {toConfirm > 0 && (
            <Link href="/deadlines" className="mt-4 block rounded-[18px] bg-sand px-4 py-3 text-sm font-semibold hover:text-primary">
              {toConfirm === 1 ? t("1 date still to confirm") : t("{n} dates still to confirm", { n: toConfirm })} →
            </Link>
          )}
        </div>
      </div>

      {state.applications.length > 0 && today && <ThisWeek />}

      <section id="applications">
        <h2 className="font-serif text-2xl font-bold">{t("Applications")}</h2>
        {state.applications.length === 0 ? (
          <p className="mt-4 border border-dashed border-line p-8 text-center text-sm text-muted">
            {t("No applications yet. Start one from your shortlist below.")}
          </p>
        ) : (
          <ul className="mt-5 space-y-4">
            {state.applications.map((a) => (
              <ApplicationCard key={a.programmeId} application={a} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-serif text-2xl font-bold">{t("Shortlist")}</h2>
        {shortlistOnly.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            {t("Nothing waiting on your shortlist.")}{" "}
            <Link href="/universities" className="text-primary underline underline-offset-2">{t("Browse programmes")}</Link>
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {shortlistOnly.map((id) => {
              const p = getProgramme(id);
              if (!p) return null;
              const check = canStartApplication(state, id);
              return (
                <li key={id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <Link href={`/programmes/${id}`} className="font-semibold hover:text-primary">{programmeName(p, t)}</Link>
                    <p className="text-sm text-muted">{uniName(getUniversity(p.universityId).name, t)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    {!check.ok && <span className="text-xs text-muted">{t(check.reason)}</span>}
                    <button
                      type="button"
                      onClick={() => studentActions.toggleShortlist(id)}
                      className="text-sm font-semibold text-muted hover:text-plum"
                    >
                      {t("Remove")}
                    </button>
                    <Link href={`/applications/${id}`} className="shrink-0 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">
                      {t("See the plan")}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="border-t border-line pt-6 text-right">
        <button
          type="button"
          onClick={() => {
            if (confirm(t("Delete your profile and all application data from this browser?"))) studentActions.reset();
          }}
          className="text-sm font-semibold text-muted hover:text-plum"
        >
          {t("Delete profile data")}
        </button>
      </div>
    </div>
  );
}

function ThisWeek() {
  const state = useStudent();
  const today = useToday()!;
  const t = useT();
  const late = overdue(state, today);
  const week = thisWeek(state, today);

  return (
    <section className={cardClass}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-2xl font-bold">{t("This week")}</h2>
        <p className="text-sm text-muted">
          {t("{n} due in the next 7 days", { n: week.length })}
          {late.length > 0 ? ` · ${t("{n} past their date", { n: late.length })}` : ""}
        </p>
      </div>
      {late.length === 0 && week.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t("Nothing due this week. Open an application to work ahead.")}</p>
      ) : (
        <div className="mt-3">
          {late.length > 0 && (
            <>
              <h3 className="mt-2 text-sm font-semibold text-plum">{t("Past their date")}</h3>
              <TaskList tasks={late} today={today} showProgramme />
            </>
          )}
          {week.length > 0 && (
            <>
              {late.length > 0 && <h3 className="mt-5 text-sm font-semibold text-muted">{t("Due this week")}</h3>}
              <TaskList tasks={week} today={today} showProgramme />
            </>
          )}
        </div>
      )}
    </section>
  );
}

function ApplicationCard({ application }: { application: Application }) {
  const state = useStudent();
  const t = useT();
  const p = getProgramme(application.programmeId);
  const today = useToday();
  if (!p) return null;
  const { done, total, ratio } = progress(tasksFor(state, application, today ?? undefined));

  return (
    <li className={cardClass}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <Link href={`/applications/${p.id}`} className="font-serif text-lg font-bold hover:text-primary">{programmeName(p, t)}</Link>
          <p className="text-sm text-muted">{uniName(getUniversity(p.universityId).name, t)} · {p.applicationRoute}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusSelect application={application} hideLabel />
          <Link
            href={`/applications/${p.id}`}
            className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            {t("Open workspace")}
          </Link>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="h-1 flex-1 bg-line">
          <div className="h-full bg-plum" style={{ width: `${ratio * 100}%` }} />
        </div>
        <span className="shrink-0 text-xs font-semibold text-muted">{t("{done}/{total} tasks", { done, total })}</span>
      </div>
    </li>
  );
}
