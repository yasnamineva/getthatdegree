"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import Link from "@/components/link";
import { useMemo, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { ShortlistButton } from "@/components/shortlist-button";
import { ArrowIcon, Button, Container } from "@/components/ui";
import { getField } from "@/lib/fields";
import { formatDate } from "@/lib/format";
import { money, roundEstimate } from "@/lib/budget";
import { commonGaps, dimensionLabels, fitInfo, fitLabels, matchProgrammes, teachingLanguage, type FitLabel, type ProgrammeMatch } from "@/lib/matching";
import { matchScholarships } from "@/lib/scholarships";
import { countAction } from "@/lib/count-action";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";
import { useToday } from "@/lib/use-today";
import { useLocale, useT } from "@/i18n/client";
import { localizeIntake } from "@/lib/catalog";
import { fitStyles, FitTag } from "./fit";

const formatEuro = (n: number, locale: string) => money(Math.round(n), "EUR", locale);

const budgetLabels: Record<ProgrammeMatch["budgetFit"], string> = {
  within: "Within budget",
  stretch: "A little above budget",
  over: "Over budget",
  unknown: "Can't compare with your budget yet",
};

export function Results() {
  const hydrated = useHydrated();
  const state = useStudent();
  const today = useToday();
  const [filter, setFilter] = useState<FitLabel | "all">("all");
  const t = useT();
  const locale = useLocale();
  const eur = (n: number) => formatEuro(n, locale);

  const result = useMemo(
    () => (state.wizard && today ? matchProgrammes(state.wizard, state.details, state.assessment, today, t, locale) : null),
    [state.wizard, state.details, state.assessment, today, t, locale],
  );
  const scholarships = useMemo(() => matchScholarships(state, t).slice(0, 3), [state, t]);

  if (!hydrated) {
    return (
      <>
        <section className="hero h-[360px]" />
        <Container className="py-16">
          <div className="h-[480px] animate-pulse rounded-[18px] bg-sand" />
        </Container>
      </>
    );
  }

  if (!state.wizard || !result) {
    return (
      <section className="hero">
        <Container className="flex min-h-[520px] flex-col items-center justify-center py-24 text-center">
          <h1 className="font-serif text-[40px] font-semibold leading-[1.2] md:text-[56px]">{t("No matches yet")}</h1>
          <p className="mt-4 max-w-md text-lg">{t("Answer eight short questions and we'll build your shortlist.")}</p>
          <div className="mt-10">
            <Button href="/wizard">{t("Start the wizard")}</Button>
          </div>
        </Container>
      </section>
    );
  }

  const { matches, excluded } = result;
  const count = (fit: FitLabel) => matches.filter((m) => m.fit === fit).length;
  const present = fitLabels.filter((fit) => count(fit) > 0);
  const shown = filter === "all" ? matches : matches.filter((m) => m.fit === filter);
  const gaps = commonGaps(matches).slice(0, 5);
  const upcoming = matches
    .filter((m) => m.nextDeadline)
    .sort((a, b) => a.nextDeadline!.date.localeCompare(b.nextDeadline!.date))
    .slice(0, 4);
  const notShortlisted = matches.filter((m) => m.fit !== "not_currently_matching" && m.deadline.state !== "passed" && !state.shortlist.includes(m.programme.id));
  const w = state.wizard;
  const summary = [
    w.level === "bachelor" ? t("Bachelor") : t("Master"),
    localizeIntake(`Autumn ${w.intakeYear}`, t),
    w.fields.length ? w.fields.map((f) => t(getField(f).label)).join(", ") : t("All fields"),
    w.countries.length ? w.countries.map((c) => t(c)).join(", ") : t("All countries in your regions"),
    t("Up to {amount}/yr", { amount: eur(w.budgetEurPerYear) }),
  ];

  return (
    <>
      <section className="hero">
        <Container className="pb-10 pt-9 md:pb-14 md:pt-14">
          <p className="inline-block rounded-full bg-white px-3 py-1 text-sm font-semibold text-primary">{t("Your University Wizard results")}</p>
          <h1 className="mt-4 font-serif text-[34px] font-semibold leading-[1.1] md:text-[50px]">
            {matches.length === 1 ? t("1 programme to look at") : t("{n} programmes to look at", { n: matches.length })}
          </h1>
          <ul className="mt-6 flex flex-wrap gap-2">
            {summary.map((s) => (
              <li key={s} className="rounded-full bg-white/80 px-3 py-1 text-sm text-ink">
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            {notShortlisted.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  studentActions.addToShortlist(notShortlisted.slice(0, 10).map((m) => m.programme.id));
                  countAction("Saved a programme");
                }}
                className="group inline-flex h-[46px] items-center gap-1 rounded-full bg-primary px-6 font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                {t("Shortlist the first {n}", { n: Math.min(10, notShortlisted.length) })}
                <ArrowIcon className="h-[25px] w-[25px] transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            )}
            <Link
              href="/wizard"
              className="inline-flex h-[46px] items-center rounded-full border border-control bg-white px-6 font-semibold transition-colors hover:border-primary hover:text-primary"
            >
              {t("Edit my answers")}
            </Link>
            {state.shortlist.length >= 2 && (
              <Link
                href="/compare"
                className="inline-flex h-[46px] items-center rounded-full border border-control bg-white px-6 font-semibold transition-colors hover:border-primary hover:text-primary"
              >
                {t("Compare shortlist")}
              </Link>
            )}
          </div>
        </Container>
      </section>

      <Container className="py-14 md:py-20">
        {matches.length === 0 ? (
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-serif text-3xl font-semibold">{t("Nothing fits all your answers yet")}</h2>
            <p className="mt-3 text-muted">{t("Try widening your destinations, adding a language, or raising the budget.")}</p>
            <ExcludedList excluded={excluded} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_300px]">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2" role="group" aria-label={t("Filter by fit")}>
                {(["all", ...present] as const).map((fit) => (
                  <button
                    key={fit}
                    type="button"
                    aria-pressed={filter === fit}
                    onClick={() => setFilter(fit)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                      filter === fit ? "border-navy bg-navy text-white" : "border-control hover:border-primary hover:text-primary"
                    }`}
                  >
                    {fit !== "all" && <Icon name={fitStyles[fit].icon} className="h-4 w-4" />}
                    {fit === "all" ? t("All") : t(fitInfo[fit].name)}
                    <span className="opacity-70">{fit === "all" ? matches.length : count(fit)}</span>
                  </button>
                ))}
              </div>
              <p className="mt-4 text-sm text-muted">
                {filter === "all" ? t("Best supported fits come first.") : t(fitInfo[filter].blurb)}
              </p>
              <ul className="mt-8 space-y-5">
                {shown.map((m, i) => (
                  <MatchCard key={m.programme.id} match={m} index={i} />
                ))}
              </ul>
              <p className="mt-8 flex gap-2 text-sm text-muted">
                <Icon name="alert" className="h-5 w-5 shrink-0" />
                {t("Fit labels are guidance, not admissions decisions. Confirm the important points with each university.")}
              </p>
              <ExcludedList excluded={excluded} />
            </div>

            <aside className="space-y-5 lg:sticky lg:top-32 lg:self-start">
              <div className="navy-band rounded-[18px] p-6 text-white shadow-soft">
                <h2 className="font-serif text-xl font-bold">{t("What the labels mean")}</h2>
                <dl className="mt-4 space-y-4">
                  {present.map((fit) => (
                    <div key={fit}>
                      <dt className="flex items-center gap-2 text-sm font-semibold">
                        <Icon name={fitStyles[fit].icon} className="h-4 w-4 text-cyan" /> {t(fitInfo[fit].name)}
                      </dt>
                      <dd className="mt-1 text-sm leading-[1.5] text-white/80">{t(fitInfo[fit].blurb)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {gaps.length > 0 && (
                <Panel title={t("Plan ahead")} icon="target">
                  <ul className="space-y-3 text-sm">
                    {gaps.map((g) => (
                      <li key={g.gap} className="leading-[1.45]">
                        {g.gap}
                        <span className="block text-xs text-muted">
                          {g.count === 1 ? t("Needed for 1 programme") : t("Needed for {n} programmes", { n: g.count })}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <PanelLink href="/tests">{t("Plan your tests")}</PanelLink>
                </Panel>
              )}
              {upcoming.length > 0 && (
                <Panel title={t("Next deadlines")} icon="calendar">
                  <ul className="space-y-3 text-sm">
                    {upcoming.map((m) => (
                      <li key={m.programme.id} className="flex gap-3">
                        <DateBadge iso={m.nextDeadline!.date} locale={locale} />
                        <span className="leading-[1.4]">
                          {uniName(m.university.name, t)}
                          <span className="block text-xs text-muted">{t(m.nextDeadline!.label)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </Panel>
              )}
              {scholarships.length > 0 && (
                <Panel title={t("Scholarships for you")} icon="award">
                  <ul className="space-y-3 text-sm">
                    {scholarships.map((s) => (
                      <li key={s.scholarship.id} className="leading-[1.4]">
                        <Link href={`/scholarships/${s.scholarship.id}`} className="font-semibold hover:text-primary">{t(s.scholarship.name)}</Link>
                        <span className="block text-xs text-muted">{t(s.reasons[0])}</span>
                      </li>
                    ))}
                  </ul>
                  <PanelLink href="/scholarships">{t("All scholarships")}</PanelLink>
                </Panel>
              )}
            </aside>
          </div>
        )}
      </Container>
    </>
  );
}

const scoreWord = (score: number | null) => (score === null ? "Not known yet" : score >= 0.8 ? "Fits" : score > 0 ? "Partly fits" : "Doesn't fit");

function MatchCard({ match: m, index }: { match: ProgrammeMatch; index: number }) {
  const t = useT();
  const locale = useLocale();
  const eur = (n: number) => formatEuro(n, locale);
  const action = "group/next inline-flex min-h-[42px] items-center gap-1 rounded-[18px] bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover";
  const arrow = <ArrowIcon className="h-4 w-4 shrink-0 transition-transform group-hover/next:translate-x-1" />;
  return (
    <li
      className="rise-in relative overflow-hidden rounded-[18px] border border-line bg-background transition-shadow duration-200 hover:shadow-[0_10px_24px_-12px_rgba(43,45,74,0.45)]"
      style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
    >
      <div className="grid gap-5 p-5 pl-7 md:grid-cols-[minmax(0,1fr)_190px] md:p-6 md:pl-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <FitTag fit={m.fit} />
            <span className="text-sm text-muted">
              {t(m.university.city)}, {t(m.university.country)}
            </span>
          </div>
          <h3 className="mt-3 font-serif text-[22px] font-bold leading-[1.25]">
            <Link href={`/programmes/${m.programme.id}`} className="transition-colors hover:text-primary-hover">
              {programmeName(m.programme, t)}
            </Link>
          </h3>
          <p className="mt-1 text-[15px] text-foreground/80">
            {uniName(m.university.name, t)} · {t("Taught in {language}", { language: teachingLanguage(m.programme, t, locale) })}
          </p>
          <Points title={t("Why it's here")} icon="check" tone="text-primary" items={m.reasons} max={3} />
          <Points title={t("To watch")} icon="alert" tone="text-magenta" items={m.concerns} max={3} />
          {m.missing.student.length > 0 && <Points title={t("What you can add")} icon="pencil" tone="text-primary" items={m.missing.student.map((x) => x.text)} max={3} />}
        </div>
        <div className="flex flex-col justify-between gap-4 border-t border-line pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <div>
            {m.yearlyCost === null ? (
              <>
                <p className="text-xs text-muted">{t("Living costs per year")}</p>
                <p className="font-serif text-2xl font-bold leading-tight">≈ {eur(roundEstimate(m.living))}</p>
                <p className="mt-1 text-sm font-semibold">{t("Plus tuition we haven't verified")}</p>
              </>
            ) : (
              <>
                <p className="text-xs text-muted">{t("Tuition and living costs per year")}</p>
                <p className="font-serif text-2xl font-bold leading-tight">{m.tuitionIsMaximum ? t("up to {amount}", { amount: eur(roundEstimate(m.yearlyCost)) }) : `≈ ${eur(roundEstimate(m.yearlyCost))}`}</p>
                <p className="mt-1 text-sm font-semibold">{m.tuitionIsMaximum && m.budgetFit === "unknown" ? t("Depends on family income") : t(budgetLabels[m.budgetFit])}</p>
                <p className="mt-1 text-xs text-muted">
                  {m.tuition === 0 ? t("No tuition fee") : t("{amount} tuition", { amount: m.tuitionIsMaximum ? t("up to {amount}", { amount: eur(m.tuition!) }) : eur(m.tuition!) })} + {t("{amount} living", { amount: eur(m.living) })}
                </p>
              </>
            )}
          </div>
          <div><ShortlistButton programmeId={m.programme.id} compact /></div>
        </div>
      </div>
      <div className="space-y-4 border-t border-line bg-sand/50 px-7 py-4 text-sm md:px-8">
        <p className="flex items-start gap-2">
          <Icon name="calendar" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            {m.deadline.text}
            {m.deadline.checkedAt && <span className="text-muted"> {t("Checked {date}", { date: formatDate(m.deadline.checkedAt, locale) })}</span>}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {m.nextAction.external ? (
            <a href={m.nextAction.href} target="_blank" rel="noreferrer" className={action}>{m.nextAction.label} {arrow}</a>
          ) : (
            <Link href={m.nextAction.href} className={action}>{m.nextAction.label} {arrow}</Link>
          )}
          <a href={m.links.programme} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">{t("Official page")}</a>
          {m.links.admissions && (
            <a href={m.links.admissions} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">{t("Admissions page")}</a>
          )}
        </div>
        <details>
          <summary className="cursor-pointer font-semibold hover:text-primary">{t("How we compared it")}</summary>
          <dl className="mt-3 divide-y divide-line rounded-[18px] border border-line bg-background">
            {m.breakdown.map((d) => (
              <div key={d.dimension} className="grid gap-x-4 px-4 py-2.5 sm:grid-cols-[170px_1fr]">
                <dt>
                  <span className="font-semibold">{t(dimensionLabels[d.dimension])}</span>
                  <span className="block text-xs text-muted">{t("Counts for {n} points of 100", { n: d.weight })}</span>
                </dt>
                <dd>
                  <span className="font-semibold">{t(scoreWord(d.score))}.</span> {d.note}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-muted">{t("The points only decide the order of the list. They don't say how likely you are to get in.")}</p>
          <Points title={t("What we haven't verified")} icon="alert" tone="text-[#8a6420]" items={m.missing.source} />
          <Points title={t("About the costs")} icon="wallet" tone="text-primary" items={m.costCaveats} />
        </details>
      </div>
    </li>
  );
}

function Points({ title, icon, tone, items: all, max = all.length }: { title: string; icon: IconName; tone: string; items: string[]; max?: number }) {
  const t = useT();
  const items = [...new Set(all)];
  if (items.length === 0) return null;
  const line = (text: string) => (
    <li key={text} className="flex gap-2">
      <Icon name={icon} className={`mt-0.5 h-4 w-4 shrink-0 ${tone}`} />
      <span className="min-w-0">{text}</span>
    </li>
  );
  return (
    <div className="mt-4 text-sm">
      <h4 className="font-semibold">{title}</h4>
      <ul className="mt-1.5 space-y-1.5">{items.slice(0, max).map(line)}</ul>
      {items.length > max && (
        <details className="mt-1.5">
          <summary className="cursor-pointer font-semibold text-primary">{t("{n} more", { n: items.length - max })}</summary>
          <ul className="mt-1.5 space-y-1.5">{items.slice(max).map(line)}</ul>
        </details>
      )}
    </div>
  );
}

const bgMonths = ["яну", "фев", "мар", "апр", "май", "юни", "юли", "авг", "сеп", "окт", "ное", "дек"];

function DateBadge({ iso, locale }: { iso: string; locale: string }) {
  const d = new Date(`${iso}T00:00:00`);
  return (
    <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-[6px] border border-control leading-none">
      <span className="text-[10px] font-semibold uppercase text-magenta">{locale === "bg" ? bgMonths[d.getMonth()] : d.toLocaleString("en-GB", { month: "short" })}</span>
      <span className="font-serif text-base font-bold">{d.getDate()}</span>
    </span>
  );
}

function Panel({ title, icon, children }: { title: string; icon: "target" | "calendar" | "award"; children: ReactNode }) {
  return (
    <section className="rounded-[18px] border border-line p-6">
      <h2 className="flex items-center gap-2 font-serif text-lg font-bold">
        <Icon name={icon} className="h-5 w-5 text-primary" />
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="group mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
      {children}
      <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

function ExcludedList({ excluded }: { excluded: { reason: string; count: number }[] }) {
  const t = useT();
  if (excluded.length === 0) return null;
  return (
    <details className="mt-6 text-sm text-muted">
      <summary className="cursor-pointer font-semibold hover:text-primary">{t("Why other programmes were left out")}</summary>
      <ul className="mt-2 space-y-1">
        {excluded.map((e) => (
          <li key={e.reason}>
            {e.reason}: {e.count}
          </li>
        ))}
      </ul>
    </details>
  );
}
