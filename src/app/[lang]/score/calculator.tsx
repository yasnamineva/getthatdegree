"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import { useDeferredValue, useMemo, useState, useSyncExternalStore } from "react";
import { inputClass, labelClass, selectClass } from "@/components/form";
import { SectionHeading } from "@/components/ui";
import { useLocale } from "@/i18n/client";
import type { T } from "@/i18n/translate";
import { useScoreT } from "./english";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { getField } from "@/lib/fields";
import { evaluateFormula, parseGrade, parseKey, slotsFor, type FormulaResult, type Slot } from "@/lib/score";
import { scoreSubjects, type ScoreFormula, type ScoreSubject } from "@/lib/score-types";
import { scoreFormulas } from "@/lib/scores";
import { studentActions, useStudent } from "@/lib/student-store";
import type { FieldId } from "@/lib/types";
import { FormulaCard } from "./formula-card";
import { GradesForm } from "./grades-form";
import { gradeNumber } from "./labels";
import { fromProfile, toProfile } from "./profile-grades";
import { clearGrades, typeGrade, useTypedGrades } from "./typed-grades";

const universityIds = [...new Set(scoreFormulas.map((f) => f.universityId))];
const fieldIds = [...new Set(scoreFormulas.flatMap((f) => f.fieldIds))];
const order = (s: ScoreSubject | undefined) => (s ? scoreSubjects.indexOf(s) : -1);
const bySubject = (a: Slot, b: Slot) => order(a.subject) - order(b.subject);

// /score#<programme id> opens the formulas of one programme. A hash, not a
// parameter, so search engines see one page.
function subscribeHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
const useHash = () => useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
function clearHash() {
  window.history.replaceState(null, "", window.location.pathname);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export function Calculator() {
  const t = useScoreT();
  const locale = useLocale();
  const { details } = useStudent();
  const typed = useTypedGrades();
  const hash = useHash();
  const [university, setUniversity] = useState("");
  const [field, setField] = useState<FieldId | "">("");
  const [query, setQuery] = useState("");
  const [onlyComplete, setOnlyComplete] = useState(false);
  const [saved, setSaved] = useState(false);

  const programme = scoreFormulas.some((f) => f.programmeIds.includes(hash)) ? getProgramme(hash) : undefined;
  const search = useDeferredValue(query.trim().toLowerCase());
  const chosen = useMemo(
    () =>
      scoreFormulas.filter(
        (f) =>
          (!programme || f.programmeIds.includes(programme.id)) &&
          (!university || f.universityId === university) &&
          (!field || f.fieldIds.includes(field)) &&
          matches(f, search, t),
      ),
    [programme, university, field, search, t],
  );

  const values = useMemo(() => {
    const own = Object.fromEntries(Object.entries(fromProfile(details)).map(([key, grade]) => [key, gradeNumber(grade, "six", locale)]));
    return { ...own, ...typed };
  }, [details, typed, locale]);
  const grades = useMemo(
    () => Object.fromEntries(Object.entries(values).flatMap(([key, text]) => { const g = parseGrade(text, parseKey(key).scale); return g === null ? [] : [[key, g]]; })),
    [values],
  );
  const slots = useMemo(() => slotsFor(chosen).sort(bySubject), [chosen]);

  const live = useDeferredValue(grades);
  const results = useMemo(() => new Map(chosen.map((f) => [f.id, evaluateFormula(f, live)])), [chosen, live]);
  const complete = chosen.filter((f) => results.get(f.id)!.score !== null).length;
  const shown = onlyComplete ? chosen.filter((f) => results.get(f.id)!.score !== null) : chosen;
  const groups = universityIds.map((id) => ({ id, formulas: shown.filter((f) => f.universityId === id) })).filter((g) => g.formulas.length > 0);
  const change = toProfile(details, grades, t);

  if (scoreFormulas.length === 0)
    return <p className="rounded-[18px] bg-sand px-5 py-4">{t("We are still collecting the universities' official formulas, so there is nothing to calculate yet.")}</p>;

  return (
    <div className="space-y-14">
      <section>
        <SectionHeading title={t("1. What do you want to study?")} lead={t("You can skip this and see every formula we have.")} />
        {programme && (
          <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-[18px] border border-primary/30 bg-primary/5 px-4 py-3">
            <span>{t("You are looking at {programme}, {university}.", { programme: programmeName(programme, t), university: uniName(getUniversity(programme.universityId).name, t) })}</span>
            <button type="button" onClick={clearHash} className="font-semibold text-primary underline underline-offset-2">{t("Show all formulas")}</button>
          </p>
        )}
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <label className="min-w-0">
            <span className={labelClass}>{t("Speciality")}</span>
            <input type="search" value={query} maxLength={100} onChange={(e) => setQuery(e.target.value)} placeholder={t("e.g. psychology")} className={inputClass} />
          </label>
          <label className="min-w-0">
            <span className={labelClass}>{t("University")}</span>
            <select value={university} onChange={(e) => setUniversity(e.target.value)} className={selectClass}>
              <option value="">{t("All universities")}</option>
              {universityIds.map((id) => <option key={id} value={id}>{uniName(getUniversity(id).name, t)}</option>)}
            </select>
          </label>
          <label className="min-w-0">
            <span className={labelClass}>{t("Field")}</span>
            <select value={field} onChange={(e) => setField(e.target.value as FieldId | "")} className={selectClass}>
              <option value="">{t("All fields")}</option>
              {fieldIds.map((id) => <option key={id} value={id}>{t(getField(id).label)}</option>)}
            </select>
          </label>
        </div>
      </section>

      {slots.length > 0 && (
        <section>
          <SectionHeading title={t("2. Enter your grades")} lead={t("Fill in what you have, or what you expect to get. We only ask for grades that these formulas use.")} />
          <div className="mt-6">
            <GradesForm slots={slots} values={values} onType={(key, text) => { setSaved(false); typeGrade(key, text); }} />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
            <a href="#your-scores" onClick={(e) => { e.preventDefault(); document.getElementById("your-scores")?.scrollIntoView(); document.getElementById("your-scores")?.focus({ preventScroll: true }); }} className="inline-flex min-h-[54px] items-center rounded-full bg-orange px-7 text-[19px] font-bold text-white hover:bg-accent">
              {t("See my scores")}
            </a>
            {change && (
              <button type="button" onClick={() => { studentActions.updateDetails(change); setSaved(true); }} className="min-h-[46px] rounded-[18px] border border-control px-5 font-semibold hover:border-primary hover:text-primary">
                {t("Save diploma grades to my profile")}
              </button>
            )}
            {Object.keys(grades).length > 0 && (
              <button type="button" onClick={() => { setSaved(false); clearGrades(Object.keys(values)); }} className="min-h-[46px] font-semibold text-primary underline underline-offset-2">
                {t("Clear all grades")}
              </button>
            )}
            <span role="status">{saved && !change ? t("Saved to your profile.") : ""}</span>
          </div>
          <p className="mt-3 text-sm text-muted">{t("Your grades stay in this browser tab. Diploma grades from your profile are filled in for you, and your profile changes only if you press save.")}</p>
        </section>
      )}

      <section>
        <div id="your-scores" tabIndex={-1} className="scroll-mt-28 focus:outline-none">
          <SectionHeading title={t("3. Your scores")} />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p aria-live="polite">
            {chosen.length === 0
              ? t("No formula matches. Try another speciality, university or field.")
              : t("Worked out {n} of {total} scores.", { n: complete, total: chosen.length })}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyComplete} onChange={(e) => setOnlyComplete(e.target.checked)} className="h-4 w-4 accent-primary" />
            {t("Only show the scores we could work out")}
          </label>
        </div>
        {onlyComplete && complete === 0 && chosen.length > 0 && <p className="mt-5 rounded-[18px] bg-sand px-5 py-4">{t("Nothing to show yet. Enter more grades above, or untick the box to see what each formula needs.")}</p>}
        <div className="mt-6 space-y-4">
          {groups.map((g) => (
            <UniversityGroup key={g.id} id={g.id} formulas={g.formulas} results={results} grades={live} open={groups.length <= 3} />
          ))}
        </div>
      </section>
    </div>
  );
}

function matches(f: ScoreFormula, search: string, t: T) {
  if (!search) return true;
  const programmes = f.programmeIds.map((id) => getProgramme(id)?.name ?? "");
  const names = [...f.specialties, ...programmes];
  const text = [...names, ...names.map((x) => t(x))].join(" ").toLowerCase();
  return search.split(/\s+/).every((w) => text.includes(w));
}

function UniversityGroup({ id, formulas, results, grades, open }: { id: string; formulas: ScoreFormula[]; results: Map<string, FormulaResult>; grades: Record<string, number>; open: boolean }) {
  const t = useScoreT();
  const [toggled, setToggled] = useState<boolean | null>(null);
  const shown = toggled ?? open;
  const complete = formulas.filter((f) => results.get(f.id)!.score !== null).length;
  const panel = `scores-${id}`;
  return (
    <div className="rounded-[18px] bg-sand">
      <h3>
        <button type="button" aria-expanded={shown} aria-controls={panel} onClick={() => setToggled(!shown)} className="flex w-full items-center justify-between gap-4 rounded-[18px] px-5 py-4 text-left hover:text-primary">
          <span className="min-w-0">
            <span className="block font-serif text-xl font-bold">{uniName(getUniversity(id).name, t)}</span>
            <span className="block text-sm font-normal text-muted">{t("Worked out {n} of {total} scores.", { n: complete, total: formulas.length })}</span>
          </span>
          <span aria-hidden className="text-2xl text-primary">{shown ? "−" : "+"}</span>
        </button>
      </h3>
      <div id={panel} hidden={!shown}>
        {shown && (
          <ul className="space-y-4 px-3 pb-4 sm:px-5">
            {formulas.map((f) => <FormulaCard key={f.id} formula={f} result={results.get(f.id)!} grades={grades} />)}
          </ul>
        )}
      </div>
    </div>
  );
}
