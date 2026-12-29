"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import Link from "@/components/link";
import type { ReactNode } from "react";
import { getUniversity, programmes } from "@/lib/catalog";
import { cityCosts, costsMeta } from "@/lib/costs";
import { degree, estimate, firstYear, firstYearBesidesTuition, initialBudget, MAX_ITEMS, money, type Budget, type Item } from "@/lib/budget";
import { numberLimits } from "@/lib/limits";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";
import { NumberInput } from "@/components/fields";
import { VerificationBadge } from "@/components/ui";
import { useLocale, useT } from "@/i18n/client";

const selectClass =
  "select w-full rounded-[12px] border border-control bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none";

const eurIn = (locale: string) => (n: number) => money(Math.round(n), "EUR", locale);

export function BudgetCalculator() {
  const hydrated = useHydrated();
  const state = useStudent();
  const t = useT();
  const locale = useLocale();
  const eur = eurIn(locale);
  const upTo = (e: { tuitionIsMaximum: boolean }, n: number) => (e.tuitionIsMaximum ? t("up to {amount}", { amount: eur(n) }) : eur(n));

  if (!hydrated) return <p className="py-16 text-center text-muted">{t("Loading calculator…")}</p>;

  const budget = initialBudget(state);
  const save = (patch: Partial<Budget>) => studentActions.saveBudget({ ...budget, ...patch });

  const estimates = budget.items
    .map((item, index) => {
      const e = estimate(item, budget.euCitizen);
      return (
        e && {
          ...e,
          index,
          title: e.custom ? t("{city} (custom)", { city: t(e.city) }) : e.title,
          subtitle: `${t(e.city)}, ${t(e.country)}`,
        }
      );
    })
    .filter((e) => e !== null);
  const maxFirst = Math.max(1, budget.familyBudget, ...estimates.map((e) => firstYear(e) ?? firstYearBesidesTuition(e)));

  const remove = (index: number) => save({ items: budget.items.filter((_, i) => i !== index) });
  const add = (item: Item) => budget.items.length < MAX_ITEMS && save({ items: [...budget.items, item] });

  return (
    <div className="space-y-12">
      <section className="grid gap-6 md:grid-cols-3">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-muted">{t("Family budget per year (EUR)")}</span>
          <NumberInput limit={numberLimits.money} value={budget.familyBudget} onChange={(n) => save({ familyBudget: n ?? 0 })} className={selectClass.replace("select ", "")} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-muted">{t("Citizenship")}</span>
          <select
            value={budget.euCitizen ? "eu" : "non-eu"}
            onChange={(e) => save({ euCitizen: e.target.value === "eu" })}
            className={selectClass}
          >
            <option value="eu">{t("EU / EEA citizen")}</option>
            <option value="non-eu">{t("Non-EU citizen")}</option>
          </select>
        </label>
        <AddItem disabled={budget.items.length >= MAX_ITEMS} onAdd={add} />
      </section>

      {estimates.length === 0 ? (
        <div className="rounded-[18px] border border-line p-8 text-center">
          <p className="font-serif text-xl font-bold">{t("Nothing to compare yet")}</p>
          <p className="mt-2 text-muted">
            {t("Add up to {n} programmes or cities above, or", { n: MAX_ITEMS })}{" "}
            <Link href="/universities" className="prose-link">
              {t("shortlist programmes")}
            </Link>{" "}
            {t("to see them here automatically.")}
          </p>
        </div>
      ) : (
        <>
          <section aria-labelledby="compare-heading">
            <h2 id="compare-heading" className="font-serif text-2xl font-bold">{t("First-year cost vs your budget")}</h2>
            <ul className="mt-6 space-y-5">
              {estimates.map((e) => {
                const known = firstYear(e);
                // Without a sourced fee this is a minimum, never a total.
                const total = known ?? firstYearBesidesTuition(e);
                const gap = total - budget.familyBudget;
                const pct = (n: number) => `${(n / maxFirst) * 100}%`;
                return (
                  <li key={e.key}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                      <span className="font-semibold">{e.title}</span>
                      <span className={`font-semibold ${gap > 0 && !e.tuitionIsMaximum ? "text-plum" : known === null || gap > 0 ? "text-foreground/80" : "text-primary"}`}>
                        {known === null
                          ? gap > 0
                            ? t("{amount} plus tuition we haven't verified. Already over budget.", { amount: eur(total) })
                            : t("{amount} plus tuition we haven't verified", { amount: eur(total) })
                          : e.tuitionIsMaximum && gap > 0
                            ? t("up to {amount}. It depends on family income, so it may fit.", { amount: eur(total) })
                            : `${e.tuitionIsMaximum ? t("up to {amount}", { amount: eur(total) }) : eur(total)} · ${gap > 0 ? t("{amount} over budget", { amount: eur(gap) }) : t("{amount} under budget", { amount: eur(-gap) })}`}
                      </span>
                    </div>
                    <div
                      role="img"
                      aria-label={t("{title}: tuition {tuition}, living {living}, other {other}; budget {budget}", {
                        title: e.title,
                        tuition: e.tuitionYear === null ? t("Not verified yet") : eur(e.tuitionYear),
                        living: eur(e.livingYear),
                        other: eur(e.oneOff + e.annualExtras),
                        budget: eur(budget.familyBudget),
                      })}
                      className="relative mt-2 flex h-6 overflow-hidden rounded-[6px] border border-line bg-sand"
                    >
                      <span className="h-full bg-primary" style={{ width: pct(e.tuitionYear ?? 0) }} />
                      <span className="h-full bg-cyan" style={{ width: pct(e.livingYear) }} />
                      <span className="h-full bg-magenta" style={{ width: pct(e.oneOff + e.annualExtras) }} />
                      <span aria-hidden className="absolute inset-y-0 w-[3px] bg-black" style={{ left: pct(budget.familyBudget) }} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
              <Legend className="bg-primary">{t("Tuition")}</Legend>
              <Legend className="bg-cyan">{t("Living costs")}</Legend>
              <Legend className="bg-magenta">{t("Visa, travel, deposit, insurance")}</Legend>
              <Legend className="bg-black">{t("Your budget")}</Legend>
            </p>
          </section>

          <section aria-labelledby="detail-heading">
            <h2 id="detail-heading" className="font-serif text-2xl font-bold">{t("Side by side")}</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {estimates.map((e) => (
                <article key={e.key} className="flex flex-col rounded-[18px] border border-line bg-background p-5">
                  <h3 className="font-serif text-lg font-bold leading-[1.3]">{e.title}</h3>
                  <p className="text-sm text-muted">{e.subtitle}</p>
                  <dl className="mt-4 space-y-1.5 text-sm">
                    <Row label={t("Tuition / year")} value={e.tuitionYear === null ? t("Not verified yet") : e.custom && e.tuitionYear === 0 ? t("Not included") : upTo(e, e.tuitionYear)} />
                    <Row label={t("Living / year")} value={eur(e.livingYear)} />
                    {e.annualExtras > 0 && <Row label={t("Insurance & fees / year")} value={eur(e.annualExtras)} />}
                    <Row label={t("One-off costs")} value={eur(e.oneOff)} />
                    <div className="border-t border-line pt-1.5">
                      <Row label={firstYear(e) === null ? t("First year without tuition") : t("First year")} value={firstYear(e) === null ? eur(firstYearBesidesTuition(e)) : upTo(e, firstYear(e)!)} strong />
                      <Row label={t("Whole degree ({n} yrs)", { n: e.years })} value={degree(e) === null ? t("Tuition needed") : upTo(e, degree(e)!)} strong />
                    </div>
                  </dl>
                  {e.isFallback && <p className="mt-3 text-xs text-muted">{t("Living costs use the country average.")}</p>}
                  <button
                    type="button"
                    onClick={() => remove(e.index)}
                    className="mt-auto pt-4 text-left text-sm font-semibold text-primary hover:text-primary-hover"
                  >
                    {t("Remove")}
                  </button>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <VerificationBadge status={costsMeta.status} />
        <span className="text-muted">
          {t("Estimates for a frugal student in shared housing. Check each university's official cost page before deciding.")}
        </span>
      </div>

      <section className="rounded-[18px] border border-line bg-sand p-6 md:p-8">
        <h2 className="font-serif text-2xl font-bold">{t("Closing the gap")}</h2>
        <p className="mt-2 max-w-2xl">
          {t("Scholarships, need-based aid, tuition loans and part-time work can make a destination affordable. See which ones fit your profile.")}
        </p>
        <Link
          href="/scholarships"
          className="mt-5 inline-flex h-[45px] items-center rounded-[18px] bg-primary px-6 font-semibold text-white transition-all duration-200 hover:bg-primary-hover"
        >
          {t("Find scholarships")}
        </Link>
      </section>
    </div>
  );
}

function AddItem({ disabled, onAdd }: { disabled: boolean; onAdd: (item: Item) => void }) {
  const t = useT();
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-muted">{t("Add a programme or city")}</span>
      <select
        value=""
        disabled={disabled}
        onChange={(e) => {
          const [kind, ...rest] = e.target.value.split("|");
          if (kind === "p") onAdd({ kind: "programme", id: rest[0] });
          if (kind === "c") onAdd({ kind: "city", city: rest[0], country: rest[1], tuition: 0, years: 3 });
        }}
        className={selectClass}
      >
        <option value="">{disabled ? t("Up to {n} items", { n: MAX_ITEMS }) : t("Choose…")}</option>
        <optgroup label={t("Programmes")}>
          {programmes.map((p) => (
            <option key={p.id} value={`p|${p.id}`}>
              {programmeName(p, t)} · {uniName(getUniversity(p.universityId).name, t)}
            </option>
          ))}
        </optgroup>
        <optgroup label={t("Cities (living costs only)")}>
          {cityCosts.map((c) => (
            <option key={`${c.city}-${c.country}`} value={`c|${c.city}|${c.country}`}>
              {t(c.city)}, {t(c.country)}
            </option>
          ))}
        </optgroup>
      </select>
    </label>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 ${strong ? "font-semibold" : ""}`}>
      <dt className={strong ? "" : "text-muted"}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Legend({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className={`inline-block h-3 w-3 rounded-[3px] ${className}`} />
      {children}
    </span>
  );
}
