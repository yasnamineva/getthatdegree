"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { orderedItems, scale, score, subjects, type Answers } from "@/lib/discover";
import { PrimaryButton } from "@/components/form";
import { ArrowIcon } from "@/components/ui";
import { studentActions, useHydrated } from "@/lib/student-store";
import { useHref, useT } from "@/i18n/client";

const PAGE_SIZE = 8;
const STORAGE_KEY = "uniplatform:discover-progress";
const questions = orderedItems();
// Interest pages, then one page of subjects.
const pageCount = Math.ceil(questions.length / PAGE_SIZE) + 1;

function loadProgress(): { answers: Answers; page: number } {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved?.answers) return saved;
  } catch {
    // Fall through to a fresh start.
  }
  return { answers: { items: {}, subjects: {} }, page: 0 };
}

export function Assessment() {
  const hydrated = useHydrated();
  if (!hydrated) return <div className="mx-auto h-[560px] max-w-2xl animate-pulse rounded-[18px] bg-sand" />;
  return <AssessmentForm />;
}

function AssessmentForm() {
  const router = useRouter();
  const localHref = useHref();
  const t = useT();
  const [{ answers, page }, setProgress] = useState(loadProgress);
  const [error, setError] = useState("");

  const save = (next: { answers: Answers; page: number }) => {
    setProgress(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Progress just won't survive a refresh.
    }
  };

  const isSubjects = page === pageCount - 1;
  const pageItems = questions.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const answered = Object.keys(answers.items).length;
  const percent = Math.round(((answered + Object.keys(answers.subjects).length) / (questions.length + subjects.length)) * 100);

  function next() {
    if (!isSubjects && pageItems.some((q) => answers.items[q.id] === undefined)) {
      setError("Please answer every statement on this page.");
      return;
    }
    setError("");
    if (!isSubjects) {
      save({ answers, page: page + 1 });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    studentActions.saveAssessment(score(answers, new Date().toISOString().slice(0, 10)));
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
    router.push(localHref("/discover/results"));
  }

  const rows = isSubjects ? subjects.map((s) => ({ id: s, text: s })) : pageItems;
  const setValue = (id: string, v: number) =>
    save({
      page,
      answers: isSubjects ? { ...answers, subjects: { ...answers.subjects, [id]: v } } : { ...answers, items: { ...answers.items, [id]: v } },
    });

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span className="uppercase tracking-[0.12em] text-plum">
          {t("Part {n} of {total}", { n: page + 1, total: pageCount })}
        </span>
        <span className="text-muted">{t("{percent}% complete", { percent })}</span>
      </div>
      <div className="mt-3 flex gap-1.5" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={t("Progress")}>
        {Array.from({ length: pageCount }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i < page ? "bg-primary" : i === page ? "bg-magenta" : "bg-black/10"}`} />
        ))}
      </div>

      <form
        className="mt-8 rounded-[18px] border border-line bg-background shadow-soft"
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <div key={page} className="step-in p-6 sm:p-10">
          <h2 className="font-serif text-[28px] font-semibold leading-[1.2] md:text-[34px]">
            {isSubjects ? t("How do you feel about these subjects?") : t("How would you feel about…")}
          </h2>
          <p className="mt-3 text-muted">
            {isSubjects ? t("Skip any you don't take.") : t("Go with your first reaction. Ability doesn't matter here, only interest.")}
          </p>

          {/* Likert matrix: scale labels once on top (desktop), five dots per statement. */}
          <div className="mt-8 hidden grid-cols-[1fr_repeat(5,64px)] items-end gap-1 border-b border-line pb-3 text-center text-xs font-semibold text-muted md:grid">
            <span />
            {scale.map((s) => (
              <span key={s.value} className="leading-tight">
                {t(s.label)}
              </span>
            ))}
          </div>
          <div className="divide-y divide-line">
            {rows.map((q) => {
              const value = isSubjects ? answers.subjects[q.id] : answers.items[q.id];
              return (
                <fieldset key={q.id} className="grid gap-3 py-4 md:grid-cols-[1fr_repeat(5,64px)] md:items-center md:gap-1">
                  <legend className="sr-only">{t(q.text)}</legend>
                  <p aria-hidden className={`text-[17px] leading-[1.4] transition-colors ${value ? "text-foreground" : "text-foreground/90"}`}>
                    {t(q.text)}
                  </p>
                  <div className="flex items-center justify-between md:contents">
                    {scale.map((s) => {
                      const checked = value === s.value;
                      return (
                        <label key={s.value} className="flex cursor-pointer flex-col items-center gap-1 md:justify-self-center">
                          <input type="radio" name={q.id} value={s.value} checked={checked} onChange={() => setValue(q.id, s.value)} className="peer sr-only" />
                          <span
                            aria-hidden
                            className={`flex items-center justify-center rounded-full border-2 transition-all duration-200 peer-focus-visible:ring-4 peer-focus-visible:ring-primary/25 ${
                              s.value === 3 ? "h-7 w-7" : s.value === 2 || s.value === 4 ? "h-8 w-8" : "h-9 w-9"
                            } ${
                              checked
                                ? s.value >= 4
                                  ? "scale-110 border-primary bg-primary"
                                  : s.value <= 2
                                    ? "scale-110 border-plum bg-plum"
                                    : "scale-110 border-muted bg-muted"
                                : s.value >= 4
                                  ? "border-primary/50 hover:border-primary hover:bg-primary/10"
                                  : s.value <= 2
                                    ? "border-plum/50 hover:border-plum hover:bg-plum/10"
                                    : "border-control hover:border-control"
                            }`}
                          >
                            {checked && <span className="h-2 w-2 rounded-full bg-white" />}
                          </span>
                          <span className="max-w-[64px] text-center text-[11px] leading-tight text-muted md:sr-only">{t(s.label)}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-[8px] border-t border-line bg-sand/60 px-6 py-4 sm:px-10">
          <button
            type="button"
            disabled={page === 0}
            onClick={() => save({ answers, page: page - 1 })}
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 font-semibold text-muted hover:text-primary disabled:invisible"
          >
            <ArrowIcon className="h-5 w-5 rotate-180" />
            {t("Back")}
          </button>
          {error && (
            <p role="alert" className="text-sm font-semibold text-plum">
              {t(error)}
            </p>
          )}
          <PrimaryButton>{isSubjects ? t("See my results") : t("Continue")}</PrimaryButton>
        </div>
      </form>
    </div>
  );
}
