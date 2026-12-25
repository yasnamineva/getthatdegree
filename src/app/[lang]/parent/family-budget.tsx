"use client";

// Shared family budget (ROADMAP §14, after SCOIR): the parent sees the same
// estimates as the student's Budget page, read-only, so the money conversation
// starts from the same numbers.

import { useLocale, useT } from "@/i18n/client";
import { degree, estimate, firstYear, initialBudget } from "@/lib/budget";
import { completeState } from "@/lib/digest";
import type { StudentState } from "@/lib/student-state";

export function FamilyBudget({ state: saved }: { state: Partial<StudentState> }) {
  const t = useT();
  const locale = useLocale();
  const eur = (n: number) => `€${Math.round(n).toLocaleString(locale === "bg" ? "bg-BG" : "en-GB")}`;
  const state = completeState(saved);
  const budget = initialBudget(state);
  const estimates = budget.items.map((item) => estimate(item, budget.euCitizen)).filter((e) => e !== null);
  if (estimates.length === 0) return null;
  // The calculator has a starting value; only a figure the student entered is "the budget".
  const yearly = (saved.budget?.familyBudget as number | undefined) ?? state.wizard?.budgetEurPerYear ?? null;
  const known = estimates.map(firstYear).filter((n) => n !== null);
  const max = Math.max(1, yearly ?? 0, ...known);
  const pct = (n: number) => `${(n / max) * 100}%`;
  const fits = yearly === null ? 0 : known.filter((n) => n <= yearly).length;

  return (
    <div className="mt-6 rounded-[18px] bg-sand/60 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-serif text-lg font-bold">{t("Family budget")}</p>
        {yearly !== null && (
          <p className="text-sm">
            {t("Yearly budget")}: <strong>{eur(yearly)}</strong>
          </p>
        )}
      </div>
      <p className="mt-1 text-sm text-muted">
        {yearly === null ? t("No yearly budget set yet. Agree one together.") : t("{n} of {total} options with a known cost fit the first-year budget.", { n: fits, total: known.length })}
      </p>
      <ul className="mt-4 space-y-4">
        {estimates.map((e) => {
          const first = firstYear(e);
          const whole = degree(e);
          const title = e.custom ? t("{city} (custom)", { city: t(e.city) }) : e.title;
          if (first === null || e.tuitionYear === null)
            return (
              <li key={e.key} className="text-sm">
                <span className="font-semibold">{title}</span> <span className="text-muted">· {t(e.city)}</span>
                <p>{t("Tuition not confirmed, so we can't give a total. Living costs: about {amount} a year.", { amount: eur(e.livingYear) })}</p>
              </li>
            );
          const gap = yearly === null ? null : first - yearly;
          return (
            <li key={e.key}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span>
                  <span className="font-semibold">{title}</span> <span className="text-muted">· {t(e.city)}</span>
                </span>
                <span className={gap !== null && gap > 0 ? "font-semibold text-plum" : "font-semibold text-primary"}>
                  {e.tuitionIsMaximum ? t("up to {amount}", { amount: eur(first) }) : eur(first)}
                  {gap !== null && ` · ${gap > 0 ? t("{amount} over budget", { amount: eur(gap) }) : t("{amount} under budget", { amount: eur(-gap) })}`}
                </span>
              </div>
              <div
                role="img"
                aria-label={t("{title}: tuition {tuition}, living {living}, other {other}", { title, tuition: eur(e.tuitionYear), living: eur(e.livingYear), other: eur(e.oneOff + e.annualExtras) })}
                className="relative mt-1.5 flex h-4 overflow-hidden rounded-[5px] border border-control bg-background"
              >
                <span className="h-full bg-primary" style={{ width: pct(e.tuitionYear) }} />
                <span className="h-full bg-cyan" style={{ width: pct(e.livingYear) }} />
                <span className="h-full bg-magenta" style={{ width: pct(e.oneOff + e.annualExtras) }} />
                {yearly !== null && <span aria-hidden className="absolute inset-y-0 w-[3px] bg-black" style={{ left: pct(yearly) }} />}
              </div>
              {whole !== null && (
                <p className="mt-1 text-xs text-muted">
                  {t("Whole degree ({n} yrs)", { n: e.years })}: {eur(whole)}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary" />{t("Tuition")}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-cyan" />{t("Living costs")}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-magenta" />{t("Visa, travel, deposit, insurance")}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-[3px] bg-black" />{t("Budget")}</span>
      </p>
      <p className="mt-3 text-xs text-muted">
        {t("Tuition comes from official pages; living and other costs are our estimates. Your child sets the yearly figure on their Budget page.")}
      </p>
    </div>
  );
}
