"use client";

import Link from "@/components/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { ChoiceCard, Chip, inputClass, labelClass, PrimaryButton, toggle } from "@/components/form";
import { NumberInput } from "@/components/fields";
import { Icon, type IconName } from "@/components/icons";
import { ArrowIcon } from "@/components/ui";
import { money } from "@/lib/budget";
import { countriesByRegion, countryFacts, type Country } from "@/lib/countries";
import { fields, getField } from "@/lib/fields";
import { gradeEquivalents } from "@/lib/grades";
import { numberLimits } from "@/lib/limits";
import { studentActions, useHydrated, useStudent, type StudentState } from "@/lib/student-store";
import type { FieldId, Region, ScholarshipNeed, StudyLevel, WizardAnswers } from "@/lib/types";
import { useHref, useLocale, useT } from "@/i18n/client";

const steps = [
  { id: "level", label: "Level", title: "What and when?", why: "Bachelor's and master's admissions work very differently, and deadlines depend on your start year." },
  { id: "field", label: "Field", title: "What do you want to study?", why: "Pick up to five fields. Not sure yet? Discover suggests fields from your interests." },
  { id: "where", label: "Destination", title: "Where would you like to study?", why: "Tuition, application systems and deadlines are set country by country." },
  { id: "language", label: "Language", title: "Which languages can you study in?", why: "Many countries are far cheaper if you can study in the local language." },
  { id: "budget", label: "Budget", title: "What is your yearly budget?", why: "Tuition plus living costs. We compare it with fees we found on official pages and say when we don't have one." },
  { id: "academics", label: "Grades", title: "Your academic profile", why: "We compare your average with the minimums that universities publish. Leave it empty if you don't know it." },
  { id: "scholarship", label: "Funding", title: "Do you need a scholarship?", why: "Funding changes which destinations are realistic. We match scholarships to your profile." },
  { id: "priorities", label: "Priorities", title: "What matters most to you?", why: "Choose up to three. For now only low cost and teaching in English change the order of your matches, because we don't have checked data for the rest." },
] as const;

const regionCards: { id: Region; title: string; text: string; icon: IconName }[] = [
  { id: "bulgaria", title: "Bulgaria", text: "Stay close to home. Low tuition, Bulgarian or English programmes.", icon: "flag" },
  { id: "europe", title: "Europe", text: "EU tuition rights in most countries, many English-taught programmes, plus the UK and Switzerland.", icon: "globe" },
  { id: "global", title: "Outside Europe", text: "Higher costs, holistic admissions, and generous aid at some universities.", icon: "plane" },
];

const otherLanguageOptions = ["German", "Dutch", "French", "Spanish", "Italian", "Danish", "Swedish", "Czech"];

const priorityOptions: { id: WizardAnswers["priorities"][number]; label: string; icon: IconName }[] = [
  { id: "cost", label: "Low cost", icon: "wallet" },
  { id: "ranking", label: "Reputation", icon: "star" },
  { id: "career", label: "Career prospects", icon: "briefcase" },
  { id: "research", label: "Research", icon: "flask" },
  { id: "city", label: "City & student life", icon: "city" },
  { id: "english", label: "Teaching in English", icon: "language" },
];

const scholarshipOptions: { id: ScholarshipNeed; title: string; text: string; icon: IconName }[] = [
  { id: "essential", title: "Yes, I can't go without one", text: "Show destinations and programmes where funding is realistic.", icon: "award" },
  { id: "helpful", title: "It would help", text: "Show programmes within a stretch of my budget, plus matching scholarships.", icon: "sparkle" },
  { id: "no", title: "No, my budget covers it", text: "Hide programmes that are clearly above my budget.", icon: "wallet" },
];

const BUDGET_MIN = 3000;
const BUDGET_MAX = 80000;

function initialAnswers(state: StudentState, params: URLSearchParams): WizardAnswers {
  const fromParams = (params.get("fields") ?? "").split(",").filter((f): f is FieldId => fields.some((x) => x.id === f));
  const country = params.get("country");
  const base: WizardAnswers = state.wizard ?? {
    level: state.profile?.level ?? "bachelor",
    intakeYear: Number(state.profile?.intake) || 2027,
    fields: state.assessment?.fields.slice(0, 3) ?? [],
    regions: ["europe"],
    countries: state.profile?.countries ?? [],
    englishOnly: true,
    otherLanguages: [],
    budgetEurPerYear: 15000,
    willingToBorrow: false,
    averageGrade: state.details.averageGrade,
    scholarship: "helpful",
    priorities: ["cost", "career"],
    citySize: "any",
  };
  const answers = { ...base };
  if (fromParams.length > 0) answers.fields = fromParams;
  if (country) {
    const facts = countryFacts.find((c) => c.name === country);
    if (facts) {
      answers.countries = [...new Set([...answers.countries, facts.name])];
      answers.regions = [...new Set([...answers.regions, facts.region])];
    }
  }
  return answers;
}

/** Each country's fee ranges, widened on the server to hold the programmes we list. */
type Fees = { fees: Record<string, Pick<Country, "tuitionEu" | "tuitionNonEu">> };

export function Wizard({ fees }: Fees) {
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-[560px] animate-pulse rounded-[18px] bg-white/60" />;
  return <WizardForm fees={fees} />;
}

function WizardForm({ fees }: Fees) {
  const router = useRouter();
  const localHref = useHref();
  const params = useSearchParams();
  const state = useStudent();
  const [answers, setAnswers] = useState(() => initialAnswers(state, params));
  const [euCitizen, setEuCitizen] = useState(state.details.euCitizen ?? true);
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(state.wizard ? steps.length - 1 : 0);
  const [error, setError] = useState("");
  const t = useT();

  const update = <K extends keyof WizardAnswers>(key: K, value: WizardAnswers[K]) => setAnswers((a) => ({ ...a, [key]: value }));
  const current = steps[step];
  const withFees = (c: Country): Country => ({ ...c, ...fees[c.name] });
  const visibleCountries = answers.regions.flatMap((r) => countriesByRegion[r]).map(withFees);
  const last = step === steps.length - 1;

  function go(to: number) {
    setError("");
    setStep(to);
    setFurthest((f) => Math.max(f, to));
    document.getElementById("wizard-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function validate() {
    if (current.id === "where" && answers.regions.length === 0) return "Choose at least one region.";
    if (current.id === "field" && answers.fields.length > 5) return "Choose at most five fields.";
    if (current.id === "academics" && answers.averageGrade !== undefined && (answers.averageGrade < 2 || answers.averageGrade > 6))
      return "Bulgarian averages are between 2.00 and 6.00.";
    return "";
  }

  function next() {
    const problem = validate();
    setError(problem);
    if (problem) return;
    if (!last) return go(step + 1);
    const countries = answers.countries.filter((c) => visibleCountries.some((v) => v.name === c));
    studentActions.saveWizard({ ...answers, countries, completedAt: new Date().toISOString().slice(0, 10) });
    studentActions.updateDetails({ euCitizen, averageGrade: answers.averageGrade ?? state.details.averageGrade });
    router.push(localHref("/wizard/results"));
  }

  return (
    <div id="wizard-top" className="grid scroll-mt-32 gap-8 lg:grid-cols-[230px_1fr] lg:gap-12">
      {/* Step rail: numbered like the reference's section markers, sticky on desktop. */}
      <nav aria-label={t("Wizard steps")} className="lg:sticky lg:top-32 lg:self-start">
        <ol className="flex gap-1.5 lg:flex-col lg:gap-0">
          {steps.map((s, i) => {
            const done = i < step || (i <= furthest && i !== step);
            const reachable = i <= furthest;
            return (
              <li key={s.id} className="flex-1 lg:flex-none">
                <button
                  type="button"
                  onClick={() => reachable && go(i)}
                  disabled={!reachable}
                  aria-current={i === step ? "step" : undefined}
                  className="group flex w-full items-center gap-3 py-0 text-left disabled:cursor-default lg:py-2.5"
                >
                  <span
                    className={`flex h-2 w-full items-center justify-center rounded-full text-sm font-semibold transition-all duration-300 lg:h-9 lg:w-9 lg:shrink-0 lg:border ${
                      i === step
                        ? "bg-cyan text-ink lg:border-cyan lg:shadow-[0_0_0_4px_rgba(255,201,120,0.35)]"
                        : done
                          ? "bg-primary text-white lg:border-primary"
                          : "bg-line text-muted lg:border-line lg:bg-white"
                    }`}
                  >
                    <span className="hidden lg:inline">{done ? <Icon name="check" className="h-4 w-4" /> : i + 1}</span>
                  </span>
                  <span
                    className={`hidden text-[15px] transition-colors lg:inline ${
                      i === step ? "font-semibold text-foreground" : reachable ? "text-foreground/80 group-hover:text-primary" : "text-muted"
                    }`}
                  >
                    {t(s.label)}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-sm text-muted lg:hidden">
          {t("Step {n} of {total}", { n: step + 1, total: steps.length })}: <span className="font-semibold text-foreground">{t(current.label)}</span>
        </p>
      </nav>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
        className="rounded-[18px] border border-line bg-background shadow-soft"
      >
        <div key={current.id} className="step-in p-6 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-plum">
            {t("Step {n} of {total}", { n: step + 1, total: steps.length })}
          </p>
          <h2 className="mt-2 font-serif text-[28px] font-semibold leading-[1.2] md:text-[34px]">{t(current.title)}</h2>
          <p className="mt-3 max-w-xl leading-[1.6] text-muted">{t(current.why)}</p>
          <div className="mt-8 space-y-8">
            {current.id === "level" && <LevelStep answers={answers} update={update} />}
            {current.id === "field" && <FieldStep answers={answers} update={update} state={state} />}
            {current.id === "where" && <WhereStep answers={answers} update={update} countries={visibleCountries} euCitizen={euCitizen} />}
            {current.id === "language" && <LanguageStep answers={answers} update={update} />}
            {current.id === "budget" && (
              <BudgetStep
                answers={answers}
                update={update}
                euCitizen={euCitizen}
                countries={answers.countries.length ? countryFacts.filter((c) => answers.countries.includes(c.name)).map(withFees) : visibleCountries}
              />
            )}
            {current.id === "academics" && <AcademicsStep answers={answers} update={update} euCitizen={euCitizen} setEuCitizen={setEuCitizen} />}
            {current.id === "scholarship" && (
              <div className="grid gap-3">
                {scholarshipOptions.map((o) => (
                  <ChoiceCard key={o.id} icon={o.icon} selected={answers.scholarship === o.id} onClick={() => update("scholarship", o.id)} title={t(o.title)} text={t(o.text)} />
                ))}
                <p className="text-sm text-muted">{t("Scholarships are competitive and never guaranteed. We show realistic options, not promises.")}</p>
              </div>
            )}
            {current.id === "priorities" && <PrioritiesStep answers={answers} update={update} />}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-[8px] border-t border-line bg-sand/60 px-6 py-4 sm:px-10">
          <button
            type="button"
            onClick={() => go(step - 1)}
            disabled={step === 0}
            className="inline-flex items-center gap-2 rounded-[18px] px-3 py-2 font-semibold text-muted transition-colors hover:text-primary disabled:invisible"
          >
            <ArrowIcon className="h-5 w-5 rotate-180" />
            {t("Back")}
          </button>
          {error && (
            <p role="alert" className="order-last w-full text-sm font-semibold text-plum sm:order-none sm:w-auto">
              {t(error)}
            </p>
          )}
          <div className="flex items-center gap-2">
            {!last && current.id !== "level" && current.id !== "where" && (
              <button type="button" onClick={() => go(step + 1)} className="rounded-[18px] px-4 py-2 font-semibold text-muted hover:text-primary">
                {t("Skip")}
              </button>
            )}
            <PrimaryButton>{last ? t("See my matches") : t("Continue")}</PrimaryButton>
          </div>
        </div>
      </form>
    </div>
  );
}

type StepProps = { answers: WizardAnswers; update: <K extends keyof WizardAnswers>(key: K, value: WizardAnswers[K]) => void };

function LevelStep({ answers, update }: StepProps) {
  const t = useT();
  return (
    <>
      <fieldset>
        <legend className={labelClass}>{t("Study level")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["bachelor", "master"] as StudyLevel[]).map((l) => (
            <ChoiceCard
              key={l}
              icon={l === "bachelor" ? "cap" : "book"}
              selected={answers.level === l}
              onClick={() => update("level", l)}
              title={l === "bachelor" ? t("Bachelor's degree") : t("Master's degree")}
              text={l === "bachelor" ? t("After secondary school. Usually 3–4 years.") : t("After a first degree. Usually 1–2 years.")}
            />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className={labelClass}>{t("Start year")}</legend>
        <div className="flex flex-wrap gap-2">
          {[2027, 2028, 2029].map((y) => (
            <Chip key={y} selected={answers.intakeYear === y} onClick={() => update("intakeYear", y)}>
              {t("Autumn {year}", { year: y })}
            </Chip>
          ))}
        </div>
      </fieldset>
    </>
  );
}

function FieldStep({ answers, update, state }: StepProps & { state: StudentState }) {
  const t = useT();
  return (
    <>
      {state.assessment ? (
        <div className="flex items-start gap-3 rounded-[18px] bg-primary/[0.06] px-4 py-3 text-sm">
          <Icon name="sparkle" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <p>
            {t("Your Discover results suggest")} <strong>{state.assessment.fields.slice(0, 3).map((f) => t(getField(f).label)).join(", ")}</strong>.
          </p>
        </div>
      ) : (
        <Link
          href="/discover"
          className="group flex items-center gap-3 rounded-[18px] bg-primary/[0.06] px-4 py-3 text-sm transition-colors hover:bg-primary/[0.1]"
        >
          <Icon name="compass" className="h-5 w-5 shrink-0 text-primary" />
          <span>
            {t("Not sure?")} <strong className="text-primary">{t("Take the 10-minute Discover assessment")}</strong>
            {t(", or leave this empty to see every field.")}
          </span>
        </Link>
      )}
      <div className="flex flex-wrap gap-2">
        {fields.map((f) => (
          <Chip key={f.id} selected={answers.fields.includes(f.id)} onClick={() => update("fields", toggle(answers.fields, f.id))}>
            {t(f.label)}
          </Chip>
        ))}
      </div>
      <p className="text-sm text-muted">{t("{n} of 5 selected", { n: answers.fields.length })}</p>
    </>
  );
}

function WhereStep({ answers, update, countries, euCitizen }: StepProps & { countries: Country[]; euCitizen: boolean }) {
  const t = useT();
  return (
    <>
      <div className="grid gap-3 md:grid-cols-3">
        {regionCards.map((r) => (
          <ChoiceCard
            key={r.id}
            icon={r.icon}
            selected={answers.regions.includes(r.id)}
            onClick={() => update("regions", toggle(answers.regions, r.id))}
            title={t(r.title)}
            text={t(r.text)}
          />
        ))}
      </div>
      {countries.length > 0 && (
        <fieldset>
          <legend className={labelClass}>{t("Narrow down to specific countries (optional)")}</legend>
          <ul className="grid gap-2 sm:grid-cols-2">
            {countries.map((c) => {
              const selected = answers.countries.includes(c.name);
              const tuition = euCitizen ? c.tuitionEu : c.tuitionNonEu;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => update("countries", toggle(answers.countries, c.name))}
                    className={`flex w-full items-center justify-between gap-3 rounded-[18px] border px-4 py-3 text-left transition-all duration-200 ${
                      selected ? "border-primary bg-primary/[0.05] shadow-[0_0_0_1px_var(--primary)]" : "border-control hover:border-control"
                    }`}
                  >
                    <span>
                      <span className="block font-semibold">{t(c.name)}</span>
                      <span className="block text-xs text-muted">
                        {t("Tuition {range}/yr", { range: range(tuition) })} · {t("English-taught: {amount}", { amount: t(c.englishTaughtBachelors) })}
                      </span>
                    </span>
                    <DifficultyDots level={c.difficulty} />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm text-muted">
            {t("None selected means every country in the chosen regions.")}{" "}
            <Link href="/countries" className="text-primary underline underline-offset-2">
              {t("Compare countries")}
            </Link>
          </p>
        </fieldset>
      )}
    </>
  );
}

function DifficultyDots({ level }: { level: Country["difficulty"] }) {
  const t = useT();
  const n = level === "accessible" ? 1 : level === "competitive" ? 2 : 3;
  const label = t("Admissions: {level}", { level: t(level) });
  return (
    <span className="flex shrink-0 items-center gap-1" title={label}>
      <span className="sr-only">{label}</span>
      {[1, 2, 3].map((i) => (
        <span key={i} aria-hidden className={`h-1.5 w-3 rounded-full ${i <= n ? "bg-magenta" : "bg-line"}`} />
      ))}
    </span>
  );
}

function LanguageStep({ answers, update }: StepProps) {
  const t = useT();
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceCard icon="language" selected={answers.englishOnly} onClick={() => update("englishOnly", true)} title={t("English only")} text={t("Plus Bulgarian programmes at home.")} />
        <ChoiceCard
          icon="globe"
          selected={!answers.englishOnly}
          onClick={() => update("englishOnly", false)}
          title={t("English and other languages")}
          text={t("I speak, or will learn, another language to university level.")}
        />
      </div>
      {!answers.englishOnly && (
        <fieldset className="rise-in">
          <legend className={labelClass}>{t("Which other languages?")}</legend>
          <div className="flex flex-wrap gap-2">
            {otherLanguageOptions.map((l) => (
              <Chip key={l} selected={answers.otherLanguages.includes(l)} onClick={() => update("otherLanguages", toggle(answers.otherLanguages, l))}>
                {t(l)}
              </Chip>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">{t("Most universities ask for B2–C1 in the language of instruction, proven by a certificate.")}</p>
        </fieldset>
      )}
    </>
  );
}

function BudgetStep({ answers, update, countries, euCitizen }: StepProps & { countries: Country[]; euCitizen: boolean }) {
  const t = useT();
  const locale = useLocale();
  const eur = (n: number) => money(Math.round(n), "EUR", locale);
  const fill = ((answers.budgetEurPerYear - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100;
  const rows = countries.slice(0, 12).map((c) => {
    const tuition = euCitizen ? c.tuitionEu : c.tuitionNonEu;
    return { c, low: tuition[0] + c.livingCostMonthly[0] * 12, high: tuition[1] + c.livingCostMonthly[1] * 12 };
  });
  const scaleMax = Math.max(answers.budgetEurPerYear, ...rows.map((r) => Math.min(r.high, 90000))) * 1.08;
  const pct = (n: number) => `${Math.min(100, (n / scaleMax) * 100)}%`;

  return (
    <>
      <div>
        <p className={labelClass}>{t("Tuition + living costs per year")}</p>
        <p className="font-serif text-[44px] font-bold leading-none text-primary">{eur(answers.budgetEurPerYear)}</p>
        <input
          type="range"
          aria-label={t("Yearly budget in euros")}
          min={BUDGET_MIN}
          max={BUDGET_MAX}
          step={1000}
          value={answers.budgetEurPerYear}
          onChange={(e) => update("budgetEurPerYear", Number(e.target.value))}
          className="range mt-6 w-full"
          style={{ "--fill": `${fill}%` } as CSSProperties}
        />
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span>{eur(BUDGET_MIN)}</span>
          <span>{eur(BUDGET_MAX)}+</span>
        </div>
      </div>

      {rows.length > 0 && (
        <div>
          <p className={labelClass}>{t("Typical yearly cost by country")}</p>
          <ul className="space-y-3">
            {rows.map(({ c, low, high }) => (
              <li key={c.id} className="grid grid-cols-[110px_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[150px_1fr_110px]">
                <span className="truncate">{t(c.name)}</span>
                <span className="relative h-2.5 rounded-full bg-line/60">
                  <span
                    className={`absolute inset-y-0 rounded-full ${answers.budgetEurPerYear >= high ? "bg-[#1b6cb0]" : answers.budgetEurPerYear >= low ? "bg-amber" : "bg-magenta/70"}`}
                    style={{ left: pct(low), width: `calc(${pct(Math.min(high, scaleMax))} - ${pct(low)})` }}
                  />
                  <span aria-hidden className="absolute -inset-y-1.5 w-0.5 rounded-full bg-navy" style={{ left: pct(answers.budgetEurPerYear) }} />
                </span>
                <span className="text-right text-muted">
                  {range([low, high])}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
            <Legend className="bg-[#1b6cb0]">{t("Within budget")}</Legend>
            <Legend className="bg-amber">{t("Some programmes fit")}</Legend>
            <Legend className="bg-magenta/70">{t("Needs funding")}</Legend>
            <Legend className="bg-navy">{t("Your budget")}</Legend>
          </p>
        </div>
      )}

      <label className="flex cursor-pointer items-start gap-3 rounded-[12px] border border-line p-4 text-sm transition-colors hover:border-control">
        <input
          type="checkbox"
          checked={answers.willingToBorrow}
          onChange={(e) => update("willingToBorrow", e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-primary"
        />
        <span>
          <span className="font-semibold">{t("I'd consider a student loan or part-time work")}</span>
          <span className="block text-muted">{t("We'll keep programmes that are above budget but could work with extra income.")}</span>
        </span>
      </label>
      <p className="text-sm text-muted">
        {t("Want the full breakdown?")}{" "}
        <Link href="/money" className="text-primary underline underline-offset-2">
          {t("Open the budget calculator")}
        </Link>
      </p>
    </>
  );
}

function Legend({ className, children }: { className: string; children: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className={`inline-block h-2.5 w-2.5 rounded-full ${className}`} />
      {children}
    </span>
  );
}

function AcademicsStep({
  answers,
  update,
  euCitizen,
  setEuCitizen,
}: StepProps & { euCitizen: boolean; setEuCitizen: (v: boolean) => void }) {
  const t = useT();
  const valid = answers.averageGrade !== undefined && answers.averageGrade >= 2 && answers.averageGrade <= 6;
  const eq = valid ? gradeEquivalents(answers.averageGrade!) : null;
  return (
    <>
      <div className="grid items-end gap-6 sm:grid-cols-[220px_1fr]">
        <label>
          <span className={labelClass}>{t("Average grade")}</span>
          <NumberInput
            limit={numberLimits.grade}
            className={`${inputClass} !h-16 font-serif !text-[32px] font-bold`}
            value={answers.averageGrade}
            placeholder="5.50"
            onChange={(n) => update("averageGrade", n)}
          />
        </label>
        {eq ? (
          <dl className="rise-in grid grid-cols-2 gap-2 text-center">
            <Stat label={t("Band")} value={t(eq.band)} />
            <Stat label={t("Germany ≈")} value={eq.german.toFixed(1)} />
          </dl>
        ) : (
          <p className="pb-3 text-sm text-muted">{t("On the Bulgarian 2.00–6.00 scale. We'll show rough foreign equivalents.")}</p>
        )}
      </div>
      {eq && <p className="-mt-4 text-sm text-muted">{t("UK: {description}. Indicative only; each university applies its own rules.", { description: t(eq.uk) })}</p>}
      <fieldset>
        <legend className={labelClass}>{t("Citizenship")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <ChoiceCard icon="flag" selected={euCitizen} onClick={() => setEuCitizen(true)} title={t("EU / EEA citizen")} text={t("Bulgarian citizens pay EU fees across the EU.")} />
          <ChoiceCard icon="globe" selected={!euCitizen} onClick={() => setEuCitizen(false)} title={t("Non-EU citizen")} text={t("International fees apply in most countries.")} />
        </div>
      </fieldset>
      <p className="text-sm text-muted">
        {t("Add subject grades, certificates and test scores in your")}{" "}
        <Link href="/profile" className="text-primary underline underline-offset-2">
          {t("profile")}
        </Link>{" "}
        {t("to see exactly which requirements you already meet.")}
      </p>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] bg-sand px-2 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-serif text-lg font-bold capitalize">{value}</dd>
    </div>
  );
}

function PrioritiesStep({ answers, update }: StepProps) {
  const t = useT();
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {priorityOptions.map((p) => {
          const selected = answers.priorities.includes(p.id);
          const rank = answers.priorities.indexOf(p.id);
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={selected}
              onClick={() => update("priorities", selected ? answers.priorities.filter((x) => x !== p.id) : [...answers.priorities, p.id].slice(-3))}
              className={`relative flex flex-col items-start gap-3 rounded-[18px] border p-5 text-left transition-all duration-200 ${
                selected ? "border-primary bg-primary/[0.05] shadow-[0_0_0_1px_var(--primary)]" : "border-control hover:border-control"
              }`}
            >
              <Icon name={p.icon} className={`h-7 w-7 ${selected ? "text-primary" : "text-foreground/70"}`} />
              <span className="font-semibold">{t(p.label)}</span>
              {selected && (
                <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-magenta text-xs font-bold text-white">
                  {rank + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <fieldset>
        <legend className={labelClass}>{t("City size")}</legend>
        <div className="flex flex-wrap gap-2">
          {(["any", "big", "medium", "small"] as const).map((c) => (
            <Chip key={c} selected={answers.citySize === c} onClick={() => update("citySize", c)}>
              {t(c === "any" ? "No preference" : c === "big" ? "Big city" : c === "medium" ? "Medium city" : "Small student town")}
            </Chip>
          ))}
        </div>
      </fieldset>
    </>
  );
}

function range([min, max]: [number, number]) {
  const f = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`);
  return `EUR ${min === max ? f(min) : `${f(min)}–${f(max)}`}`;
}
