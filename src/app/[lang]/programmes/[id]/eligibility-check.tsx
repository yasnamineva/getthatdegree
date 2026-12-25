"use client";

import Link from "@/components/link";
import { Icon, type IconName } from "@/components/icons";
import { getProgramme } from "@/lib/catalog";
import { comparisonLabels, compareWithProfile, type ComparisonStatus } from "@/lib/eligibility";
import { formatDate } from "@/lib/format";
import { useHydrated, useStudent } from "@/lib/student-store";
import { useLocale, useT } from "@/i18n/client";

const statusMeta: Record<ComparisonStatus, { icon: IconName; dot: string }> = {
  appears_met: { icon: "check", dot: "bg-primary text-white" },
  appears_not_met: { icon: "alert", dot: "bg-magenta text-white" },
  unknown: { icon: "pencil", dot: "bg-cyan text-ink" },
  requires_university_confirmation: { icon: "school", dot: "bg-black/10 text-foreground" },
};

/** Each published requirement next to the student's profile. A preliminary comparison, never a verdict. */
export function EligibilityCheck({ programmeId }: { programmeId: string }) {
  const hydrated = useHydrated();
  const state = useStudent();
  const t = useT();
  const locale = useLocale();
  const programme = getProgramme(programmeId);
  if (!programme?.record) return null;
  if (!hydrated) return <div className="h-40 animate-pulse rounded-[18px] border border-line bg-sand" aria-hidden />;

  const { rows, headline } = compareWithProfile(programme, state.details, state.details.averageGrade ?? state.wizard?.averageGrade, t);
  const shown = rows.filter((r) => r.requirement.type !== "document");

  return (
    <div className="overflow-hidden rounded-[18px] border border-line">
      <div className="navy-band p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/75">{t("Preliminary comparison")}</p>
        <h3 className="mt-2 font-serif text-2xl font-bold leading-tight">{t(headline.title)}</h3>
        <p className="mt-2 max-w-2xl text-sm leading-[1.6] text-white/85">{t(headline.text)}</p>
      </div>
      <ul className="divide-y divide-line bg-background">
        {shown.map((r) => {
          const meta = statusMeta[r.status];
          return (
            <li key={r.requirement.id} className="flex items-start gap-4 px-5 py-4 sm:px-6">
              <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${meta.dot}`} aria-hidden>
                <Icon name={meta.icon} className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="text-sm font-semibold">{r.label}</span>
                  <span className="text-xs font-semibold text-foreground/70">{t(comparisonLabels[r.status])}</span>
                </p>
                <p className="mt-0.5 text-sm text-foreground/80">
                  {r.detail}{" "}
                  {r.href && (
                    <Link href={r.href} className="font-semibold text-primary underline underline-offset-2">
                      {r.href === "/profile" ? t("Update profile") : t("Plan it")}
                    </Link>
                  )}
                </p>
                {r.source && (
                  <p className="mt-1 text-xs text-muted">
                    <a href={r.source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-primary">{t("Official source")}</a>
                    {" · "}
                    {t("Checked {date}", { date: formatDate(r.source.checkedAt, locale) })}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="border-t border-line bg-background px-5 py-3 text-xs text-muted sm:px-6">
        {t("This is a preliminary comparison, not an admissions decision. The university decides.")}
      </p>
    </div>
  );
}
