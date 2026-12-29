"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import { useSyncExternalStore } from "react";
import { InstallApp } from "@/components/install-app";
import Link from "@/components/link";
import { MyScholarships } from "@/components/my-scholarships";
import { Button } from "@/components/ui";
import { useLocale, useT } from "@/i18n/client";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { deadlinesFor, scholarshipDeadlines } from "@/lib/deadlines";
import { daysBetween, formatDate } from "@/lib/format";
import { useHydrated, useStudent } from "@/lib/student-store";
import { useToday } from "@/lib/use-today";

const subscribeOnline = (l: () => void) => {
  window.addEventListener("online", l);
  window.addEventListener("offline", l);
  return () => {
    window.removeEventListener("online", l);
    window.removeEventListener("offline", l);
  };
};

const SHOWN = 12;

export function Plan() {
  const t = useT();
  const locale = useLocale();
  const hydrated = useHydrated();
  const today = useToday();
  const state = useStudent();
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);

  if (!hydrated || !today) return <div className="h-[320px] animate-pulse rounded-[18px] bg-sand" />;

  const ids = [...new Set([...state.applications.map((a) => a.programmeId), ...state.shortlist])];
  const programmes = ids.map(getProgramme).filter((p) => p !== undefined);
  const dates = [...deadlinesFor(ids), ...scholarshipDeadlines(state.savedScholarships)].filter((d) => d.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const empty = programmes.length === 0 && state.savedScholarships.length === 0;

  return (
    <div className="space-y-10">
      {!online && (
        <p role="status" className="rounded-[18px] border border-amber/60 bg-amber/10 px-5 py-4 text-sm font-semibold">
          {t("You're offline. This is the copy saved on your device, so a date may have changed since. Other pages need internet.")}
        </p>
      )}
      <InstallApp />
      {empty ? (
        <div className="rounded-[18px] border border-dashed border-control p-8 text-center">
          <p className="text-muted">{t("Your plan is empty. Add programmes or scholarships and they will appear here.")}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href="/universities">{t("Browse programmes")}</Button>
            <Button href="/scholarships" variant="outline">{t("Find scholarships")}</Button>
          </div>
        </div>
      ) : (
        <>
          <section aria-labelledby="plan-dates">
            <h2 id="plan-dates" className="font-serif text-2xl font-bold">{t("Next dates")}</h2>
            {dates.length === 0 ? (
              <p className="mt-4 text-muted">{t("No confirmed upcoming dates. Check the official pages of your programmes.")}</p>
            ) : (
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {dates.slice(0, SHOWN).map((d) => {
                  const days = daysBetween(today, d.date);
                  return (
                    <li key={`${d.programme.id}-${d.id}`} className="flex items-start justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="font-semibold">{t(d.label)}</p>
                        <p className="text-sm text-muted">{t(d.programme.name)}, {uniName(d.universityName, t)}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-serif font-bold">{formatDate(d.date, locale)}</p>
                        <p className="text-sm text-muted">{days === 0 ? t("Today") : days === 1 ? t("In 1 day") : t("In {n} days", { n: days })}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-4"><Link href="/deadlines" className="font-semibold text-primary underline underline-offset-2">{t("Open my calendar")}</Link></p>
          </section>

          <MyScholarships />

          {programmes.length > 0 && (
            <section aria-labelledby="plan-programmes">
              <h2 id="plan-programmes" className="font-serif text-2xl font-bold">{t("My programmes")}</h2>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {programmes.map((p) => {
                  const started = state.applications.some((a) => a.programmeId === p.id);
                  const university = getUniversity(p.universityId);
                  return (
                    <li key={p.id} className="flex items-start justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <Link href={started ? `/applications/${p.id}` : `/programmes/${p.id}`} className="font-semibold hover:text-primary">{programmeName(p, t)}</Link>
                        <p className="text-sm text-muted">{uniName(university.name, t)}, {t(university.country)}</p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-plum">{started ? t("Applying") : t("Shortlisted")}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
