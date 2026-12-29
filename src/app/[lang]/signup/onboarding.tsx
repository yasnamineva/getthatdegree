"use client";

import { useState, type ReactNode } from "react";
import Link from "@/components/link";
import { ChoiceCard, Chip, inputClass, labelClass, PrimaryButton, selectClass, toggle } from "@/components/form";
import { NumberInput, TextInput } from "@/components/fields";
import { Icon } from "@/components/icons";
import { LanguageSwitch } from "@/components/language-switch";
import { Button } from "@/components/ui";
import { localeNames } from "@/i18n/config";
import { useLocale, useT } from "@/i18n/client";
import { countries } from "@/lib/catalog";
import { fields } from "@/lib/fields";
import { numberLimits } from "@/lib/limits";
import { studentActions, useHydrated, useStudent, type StudentState } from "@/lib/student-store";
import { useTopOnChange } from "@/lib/use-top-on-change";
import type { StudyLevel } from "@/lib/types";

const steps = ["Welcome", "Your studies", "Subjects and countries", "Grades and budget", "Review"] as const;

type Answers = {
  name: string;
  level: StudyLevel;
  /** "" = not sure yet. */
  intake: string;
  fields: string[];
  countries: string[];
  grade: string;
  average: string;
  wantsCosts: boolean;
  budget: string;
};

function initial(s: StudentState): Answers {
  const budget = (s.budget?.familyBudget as number | undefined) ?? s.wizard?.budgetEurPerYear;
  return {
    name: s.profile?.name ?? "",
    level: s.profile?.level ?? "bachelor",
    intake: s.profile?.intake ?? "",
    fields: s.profile?.field ? s.profile.field.split(", ") : [],
    countries: s.profile?.countries ?? [],
    grade: s.details.grade?.toString() ?? "",
    average: s.details.averageGrade?.toString() ?? "",
    wantsCosts: budget !== undefined,
    budget: budget?.toString() ?? "",
  };
}

/** Problem with the optional numbers, or null. Every field may stay empty. */
export function numberProblem(a: Pick<Answers, "average" | "wantsCosts" | "budget">) {
  if (a.average !== "" && !(Number(a.average) >= 2 && Number(a.average) <= 6)) return "Bulgarian grades run from 2.00 to 6.00. Leave it empty if you're not sure.";
  if (a.wantsCosts && a.budget !== "" && !(Number(a.budget) >= 0)) return "Enter the budget as a number of euros, or leave it empty.";
  return null;
}

export function Onboarding() {
  const hydrated = useHydrated();
  const state = useStudent();
  if (!hydrated) return <div className="h-[420px] max-w-2xl animate-pulse rounded-[18px] bg-sand" />;
  return <Form saved={state} />;
}

function Form({ saved }: { saved: StudentState }) {
  const t = useT();
  const locale = useLocale();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [a, setA] = useState<Answers>(() => initial(saved));
  const update = (patch: Partial<Answers>) => setA((old) => ({ ...old, ...patch }));

  useTopOnChange(done ? "done" : step);

  function go(next: number) {
    const problem = next > step ? numberProblem(a) : null;
    setError(problem);
    if (!problem) setStep(next);
  }

  function save() {
    studentActions.saveProfile({
      email: "",
      plannedApplications: 5,
      help: "self",
      ...saved.profile,
      name: a.name.trim(),
      level: a.level,
      field: a.fields.join(", "),
      intake: a.intake,
      countries: a.countries,
    });
    studentActions.updateDetails({ grade: a.grade ? Number(a.grade) : undefined, averageGrade: a.average ? Number(a.average) : undefined });
    if (a.wantsCosts && a.budget !== "") studentActions.saveBudget({ ...saved.budget, familyBudget: Number(a.budget) });
    setDone(true);
  }

  if (done) return <Done name={a.name.trim().split(" ")[0]} />;

  const notSure = t("Not sure yet");
  const intakeText = a.intake === "" ? notSure : a.intake === "2029" ? t("Autumn 2029 or later") : t("Autumn {year}", { year: a.intake });
  const rows: { label: string; value: string; step: number }[] = [
    { label: t("Name"), value: a.name.trim() || t("Not given"), step: 0 },
    { label: t("Study level"), value: a.level === "bachelor" ? t("Bachelor") : t("Master"), step: 1 },
    { label: t("When you want to start"), value: intakeText, step: 1 },
    { label: t("Subjects"), value: a.fields.map((f) => t(f)).join(", ") || notSure, step: 2 },
    { label: t("Countries"), value: a.countries.map((c) => t(c)).join(", ") || notSure, step: 2 },
    { label: t("School year"), value: a.grade === "" ? t("Not given") : a.grade === "13" ? t("Graduated") : t("Grade {n}", { n: a.grade }), step: 3 },
    { label: t("Average grade"), value: a.average || t("Not given"), step: 3 },
    { label: t("Yearly budget"), value: a.wantsCosts && a.budget !== "" ? `€${Number(a.budget).toLocaleString(locale === "bg" ? "bg-BG" : "en-GB")}` : t("Not given"), step: 3 },
  ];

  return (
    <div className="max-w-2xl">
      <ol className="mb-10 grid grid-cols-5 gap-2" aria-label={t("Progress")}>
        {steps.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined}>
            <span className={`block h-1.5 rounded-full ${i <= step ? "bg-primary" : "bg-line"}`} />
            <span className={`mt-2 text-xs font-semibold ${i === step ? "text-primary" : "text-muted"} hidden sm:block`}>{t(label)}</span>
          </li>
        ))}
      </ol>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (step < steps.length - 1) go(step + 1);
          else save();
        }}
        className="space-y-8"
      >
        <div>
          <p className="text-sm font-semibold text-plum">{t("Step {n} of {total}", { n: step + 1, total: steps.length })}</p>
          <h2 className="mt-1 font-serif text-[28px] font-semibold leading-tight md:text-[34px]">{t(steps[step])}</h2>
        </div>

        {step === 0 && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <Facts
                title={t("What GetThatDegree does")}
                icon="check"
                items={[t("Shows requirements and dates with a link to the official source"), t("Builds a checklist you can review and change"), t("Reminds you about dates, only if you turn it on")]}
              />
              <Facts
                title={t("What it doesn't do")}
                icon="alert"
                items={[t("Submit applications: you do that in the official portal"), t("Decide or predict who gets in"), t("Replace the university's own instructions")]}
              />
            </div>
            <Field label={t("What should we call you? (optional)")} why={t("Only used to greet you and as the name on your CV.")}>
              <TextInput kind="words" className={inputClass} value={a.name} onChange={(name) => update({ name })} autoComplete="name" />
            </Field>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span>
                {t("Language")}: <strong>{localeNames[locale]}</strong>
              </span>
              <span className="rounded-[18px] bg-navy px-2">
                <LanguageSwitch className="text-white" />
              </span>
            </div>
            <p className="rounded-[18px] bg-sand p-4 text-sm leading-[1.6]">
              {t("Your answers are saved in this browser. They are stored in an account only if you sign in. You can change or delete them any time.")}{" "}
              <Link href="/privacy" className="prose-link">
                {t("Privacy")}
              </Link>
            </p>
          </>
        )}

        {step === 1 && (
          <>
            <fieldset>
              <legend className={labelClass}>{t("Study level")}</legend>
              <Why>{t("Requirements and deadlines differ for each level.")}</Why>
              <div className="grid gap-3 sm:grid-cols-2">
                <ChoiceCard selected={a.level === "bachelor"} onClick={() => update({ level: "bachelor" })} title={t("Bachelor")} text={t("After secondary school")} />
                <ChoiceCard selected={a.level === "master"} onClick={() => update({ level: "master" })} title={t("Master")} text={t("After a bachelor's degree")} />
              </div>
            </fieldset>
            <fieldset>
              <legend className={labelClass}>{t("When you want to start")}</legend>
              <Why>{t("Dates are published for each intake, so this tells us which ones matter to you.")}</Why>
              <div className="flex flex-wrap gap-2">
                {["2027", "2028", "2029"].map((year) => (
                  <Chip key={year} selected={a.intake === year} onClick={() => update({ intake: year })}>
                    {year === "2029" ? t("Autumn 2029 or later") : t("Autumn {year}", { year })}
                  </Chip>
                ))}
                <Chip selected={a.intake === ""} onClick={() => update({ intake: "" })}>
                  {notSure}
                </Chip>
              </div>
            </fieldset>
          </>
        )}

        {step === 2 && (
          <>
            <fieldset>
              <legend className={labelClass}>{t("Subjects that interest you")}</legend>
              <Why>{t("Used to suggest programmes. Choose as many as you like.")}</Why>
              <div className="flex flex-wrap gap-2">
                <Chip selected={a.fields.length === 0} onClick={() => update({ fields: [] })}>
                  {notSure}
                </Chip>
                {[...new Set([...fields.map((f) => f.label), ...a.fields])].map((label) => (
                  <Chip key={label} selected={a.fields.includes(label)} onClick={() => update({ fields: toggle(a.fields, label) })}>
                    {t(label)}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className={labelClass}>{t("Countries that interest you")}</legend>
              <Why>{t("Each country has its own application system and documents.")}</Why>
              <div className="flex flex-wrap gap-2">
                <Chip selected={a.countries.length === 0} onClick={() => update({ countries: [] })}>
                  {notSure}
                </Chip>
                {countries.map((c) => (
                  <Chip key={c} selected={a.countries.includes(c)} onClick={() => update({ countries: toggle(a.countries, c) })}>
                    {t(c)}
                  </Chip>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {step === 3 && (
          <>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label={t("School year")} why={t("Tells us which papers you can already get.")}>
                <select className={selectClass} value={a.grade} onChange={(e) => update({ grade: e.target.value })}>
                  <option value="">{t("Prefer not to say")}</option>
                  {[8, 9, 10, 11, 12].map((g) => (
                    <option key={g} value={g}>
                      {t("Grade {n}", { n: g })}
                    </option>
                  ))}
                  <option value="13">{t("Graduated")}</option>
                </select>
              </Field>
              <Field label={t("Average grade (2.00–6.00)")} why={t("Compared with minimums that universities publish. Leave it empty if you're not sure.")}>
                <NumberInput limit={numberLimits.grade} className={inputClass} value={a.average === "" ? undefined : Number(a.average)} onChange={(n) => update({ average: n?.toString() ?? "" })} />
              </Field>
            </div>
            <fieldset>
              <legend className={labelClass}>{t("Do you want results that take cost into account?")}</legend>
              <Why>{t("We ask about a budget only if you say yes.")}</Why>
              <div className="grid gap-3 sm:grid-cols-2">
                <ChoiceCard selected={a.wantsCosts} onClick={() => update({ wantsCosts: true })} title={t("Yes")} text={t("Compare costs with a yearly budget")} />
                <ChoiceCard selected={!a.wantsCosts} onClick={() => update({ wantsCosts: false, budget: "" })} title={t("Not now")} text={t("You can add a budget later")} />
              </div>
            </fieldset>
            {a.wantsCosts && (
              <Field label={t("Yearly budget in euros (optional)")} why={t("Tuition and living costs together. A rough number is fine.")}>
                <NumberInput limit={numberLimits.money} className={inputClass} value={a.budget === "" ? undefined : Number(a.budget)} onChange={(n) => update({ budget: n?.toString() ?? "" })} />
              </Field>
            )}
          </>
        )}

        {step === 4 && (
          <>
            <p className="text-muted">{t("Check your answers. Nothing is saved until you press the button.")}</p>
            <dl className="divide-y divide-line rounded-[18px] border border-line px-5">
              {rows.map((r) => (
                <div key={r.label} className="flex items-start justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <dt className="text-sm text-muted">{r.label}</dt>
                    <dd className="font-semibold">{r.value}</dd>
                  </div>
                  <button type="button" onClick={() => go(r.step)} aria-label={t("Change: {field}", { field: r.label })} className="shrink-0 text-sm font-semibold text-primary underline underline-offset-2">
                    {t("Change")}
                  </button>
                </div>
              ))}
            </dl>
          </>
        )}

        {error && (
          <p role="alert" className="text-sm font-semibold text-magenta">
            {t(error)}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          {step > 0 ? (
            <button type="button" onClick={() => go(step - 1)} className="h-12 rounded-[18px] px-2 font-semibold text-muted hover:text-primary">
              ← {t("Back")}
            </button>
          ) : (
            <Link href="/universities" className="font-semibold text-muted underline-offset-2 hover:text-primary hover:underline">
              {t("Explore without a profile")}
            </Link>
          )}
          <PrimaryButton>{step === steps.length - 1 ? t("Save my profile") : t("Continue")}</PrimaryButton>
        </div>
      </form>
    </div>
  );
}

function Why({ children }: { children: ReactNode }) {
  return <p className="-mt-1 mb-3 text-sm text-muted">{children}</p>;
}

function Field({ label, why, children }: { label: string; why: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
      <span className="mt-1.5 block text-sm text-muted">{why}</span>
    </label>
  );
}

function Facts({ title, icon, items }: { title: string; icon: "check" | "alert"; items: string[] }) {
  return (
    <section className="rounded-[18px] border border-line p-5">
      <h3 className="font-serif text-lg font-bold">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm leading-[1.55]">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <Icon name={icon} className={`mt-0.5 h-4 w-4 shrink-0 ${icon === "check" ? "text-[#1b6cb0]" : "text-magenta"}`} />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Done({ name }: { name: string }) {
  const t = useT();
  return (
    <div className="navy-band max-w-2xl rounded-[18px] p-8 text-white shadow-soft md:p-10" role="status">
      <h2 className="font-serif text-[30px] font-semibold leading-tight">{name ? t("Saved, {name}", { name }) : t("Saved")}</h2>
      <p className="mt-3 max-w-lg leading-[1.6] text-white/85">
        {t("Your profile is saved in this browser. Searching and planning are free for Bulgaria and one country abroad at a time.")}
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Button href="/wizard" variant="light" arrow>
          {t("Find programmes")}
        </Button>
        <Button href="/dashboard" variant="outlineLight">
          {t("Go to my dashboard")}
        </Button>
        <Button href="/packages" variant="outlineLight">
          {t("See packages")}
        </Button>
      </div>
    </div>
  );
}
