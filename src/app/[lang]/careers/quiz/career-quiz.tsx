"use client";

import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import Link from "@/components/link";
import { ChoiceCard, labelClass, PrimaryButton } from "@/components/form";
import { Icon, type IconName } from "@/components/icons";
import { ArrowIcon } from "@/components/ui";
import { useHref, useT } from "@/i18n/client";
import { styleScales, valueLabels, type WorkValue } from "@/lib/careers";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";
import { useTopOnChange } from "@/lib/use-top-on-change";
import type { CareerPrefs } from "@/lib/types";

const valueIcons: Record<WorkValue, IconName> = {
  helping: "user",
  creating: "pencil",
  earning: "wallet",
  independence: "compass",
  security: "bookmark",
  impact: "globe",
  variety: "sparkle",
  leading: "flag",
};

const steps = ["values", "style", "route"] as const;

export function CareerQuiz() {
  const hydrated = useHydrated();
  if (!hydrated) return <div className="mx-auto h-[520px] max-w-3xl animate-pulse rounded-[18px] bg-white/60" />;
  return <QuizForm />;
}

function QuizForm() {
  const t = useT();
  const href = useHref();
  const router = useRouter();
  const state = useStudent();
  const saved = state.careerPrefs;
  const [step, setStep] = useState(0);
  useTopOnChange(step);
  const [values, setValues] = useState<WorkValue[]>(saved?.values ?? []);
  const [style, setStyle] = useState<CareerPrefs["style"]>(saved?.style ?? { people: 0.5, hands: 0.5, outdoors: 0.3, structure: 0.5 });
  const [route, setRoute] = useState<CareerPrefs["route"]>(saved?.route ?? "open");
  const [futureLens, setFutureLens] = useState(saved?.futureLens ?? false);
  const current = steps[step];

  function finish() {
    studentActions.saveCareerPrefs({ values, style, route, futureLens, completedAt: new Date().toISOString().slice(0, 10) });
    router.push(href("/careers"));
  }

  return (
    <div className="mx-auto max-w-3xl">
      {!state.assessment && (
        <Link href="/discover/assessment" className="mb-6 flex items-center gap-3 rounded-[18px] bg-primary/[0.07] px-5 py-4 text-sm hover:bg-primary/[0.1]">
          <Icon name="compass" className="h-5 w-5 shrink-0 text-primary" />
          <span>
            {t("For the best matches, take the 10-minute interest assessment first. Your interests count most.")}{" "}
            <strong className="text-primary">{t("Start Discover")}</strong>
          </span>
        </Link>
      )}

      <div className="mb-3 flex gap-1.5" aria-hidden>
        {steps.map((s, i) => (
          <span key={s} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-primary" : i === step ? "bg-magenta" : "bg-black/10"}`} />
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (step < steps.length - 1) setStep(step + 1);
          else finish();
        }}
        className="rounded-[18px] border border-line bg-background shadow-soft"
      >
        <div key={current} className="step-in p-6 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-plum">{t("Step {n} of {total}", { n: step + 1, total: steps.length })}</p>

          {current === "values" && (
            <>
              <h2 className="mt-2 font-serif text-[28px] font-semibold leading-[1.2] md:text-[34px]">{t("What matters most to you in work?")}</h2>
              <p className="mt-3 text-muted">{t("Pick up to three. There are no wrong answers.")}</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {(Object.keys(valueLabels) as WorkValue[]).map((v) => (
                  <ChoiceCard
                    key={v}
                    icon={valueIcons[v]}
                    selected={values.includes(v)}
                    onClick={() => setValues(values.includes(v) ? values.filter((x) => x !== v) : [...values, v].slice(-3))}
                    title={t(valueLabels[v].label)}
                    text={t(valueLabels[v].text)}
                  />
                ))}
              </div>
            </>
          )}

          {current === "style" && (
            <>
              <h2 className="mt-2 font-serif text-[28px] font-semibold leading-[1.2] md:text-[34px]">{t("How do you like to work?")}</h2>
              <p className="mt-3 text-muted">{t("Move each slider to where you'd feel most at home.")}</p>
              <div className="mt-8 space-y-8">
                {styleScales.map((s) => (
                  <label key={s.key} className="block">
                    <span className={labelClass}>{t(s.title)}</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={style[s.key]}
                      onChange={(e) => setStyle({ ...style, [s.key]: Number(e.target.value) })}
                      className="range w-full"
                      style={{ "--fill": `${style[s.key] * 100}%` } as CSSProperties}
                    />
                    <span className="mt-2 flex justify-between gap-4 text-sm text-muted">
                      <span>{t(s.left)}</span>
                      <span className="text-right">{t(s.right)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </>
          )}

          {current === "route" && (
            <>
              <h2 className="mt-2 font-serif text-[28px] font-semibold leading-[1.2] md:text-[34px]">{t("Which study route appeals to you?")}</h2>
              <p className="mt-3 text-muted">{t("Many well-paid, in-demand jobs start with a vocational route. We'll show both unless you choose.")}</p>
              <div className="mt-8 grid gap-3">
                <ChoiceCard icon="cap" selected={route === "university"} onClick={() => setRoute("university")} title={t("University")} text={t("A bachelor's degree, possibly a master's.")} />
                <ChoiceCard icon="briefcase" selected={route === "vocational"} onClick={() => setRoute("vocational")} title={t("Vocational or practical")} text={t("Vocational school, apprenticeship or a professional bachelor.")} />
                <ChoiceCard icon="compass" selected={route === "open"} onClick={() => setRoute("open")} title={t("Open to both")} text={t("Show me everything.")} />
              </div>
              <fieldset className="mt-10">
                <legend className={labelClass}>{t("Future-proof lens")}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ChoiceCard icon="sparkle" selected={!futureLens} onClick={() => setFutureLens(false)} title={t("Interests first")} text={t("Rank by fit; job outlook only nudges the order.")} />
                  <ChoiceCard icon="chart" selected={futureLens} onClick={() => setFutureLens(true)} title={t("Weigh the future more")} text={t("Give more weight to demand, pay and how AI changes the work.")} />
                </div>
              </fieldset>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-b-[8px] border-t border-line bg-sand/60 px-6 py-4 sm:px-10">
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            disabled={step === 0}
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 font-semibold text-muted hover:text-primary disabled:invisible"
          >
            <ArrowIcon className="h-5 w-5 rotate-180" />
            {t("Back")}
          </button>
          <PrimaryButton>{step < steps.length - 1 ? t("Continue") : t("See my careers")}</PrimaryButton>
        </div>
      </form>
    </div>
  );
}
