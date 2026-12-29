"use client";

import { acceptNumberText } from "@/lib/limits";
import { programmeName } from "@/lib/programme-name";
import { useId, useState } from "react";
import { SourceLine, StatusTag } from "@/components/evidence";
import { inputClass, labelClass, selectClass } from "@/components/form";
import Link from "@/components/link";
import { useLocale } from "@/i18n/client";
import { useScoreT } from "./english";
import { getProgramme } from "@/lib/catalog";
import { bestCase, differenceFrom, finishingSlots, gradeNeeded, slotKey, startYear, type FormulaResult, type Grades } from "@/lib/score";
import type { ScoreCutoff, ScoreFormula } from "@/lib/score-types";
import { constantText, cutoffText, gradeNumber, inputText, plainNumber, scoreNumber, slotText, termText } from "./labels";

/** The intake students are applying for now. A rule for an earlier one is marked. */
const CURRENT_INTAKE = "2027/28";
const NAMES = 4;
const ROWS = 4;

export function FormulaCard({ formula: f, result, grades }: { formula: ScoreFormula; result: FormulaResult; grades: Grades }) {
  const t = useScoreT();
  const locale = useLocale();
  const n = (x: number) => plainNumber(x, locale);
  const score = (x: number) => scoreNumber(x, locale);
  const programmes = f.programmeIds.flatMap((id) => getProgramme(id) ?? []);
  const older = startYear(f.academicYear) < startYear(CURRENT_INTAKE);
  const started = result.best.terms.some((x) => x.used);
  const possible = result.score === null && started ? bestCase(f, grades) : null;
  const used = result.best.terms.flatMap((x) => x.used ?? []);

  return (
    <li className="rounded-[18px] border border-line bg-background p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-[240px]">
          <h4 className="break-words font-serif text-lg font-bold leading-snug">{f.specialties.slice(0, NAMES).map((x) => t(x)).join(", ")}</h4>
          {f.specialties.length > NAMES && (
            <details className="mt-1 text-sm">
              <summary className="cursor-pointer font-semibold text-primary">{t("and {n} more", { n: f.specialties.length - NAMES })}</summary>
              <p className="mt-1">{f.specialties.slice(NAMES).map((x) => t(x)).join(", ")}</p>
            </details>
          )}
          <p className="mt-2">
            {older ? (
              <StatusTag icon="alert" tone="warn">{t("Rule for {year}, not for {current}", { year: f.academicYear, current: CURRENT_INTAKE })}</StatusTag>
            ) : (
              <StatusTag icon="calendar" tone="plain">{t("Rule for {year}", { year: f.academicYear })}</StatusTag>
            )}
          </p>
        </div>
        <p className="shrink-0">
          <span className="block text-sm text-muted">{t("Your score")}</span>
          <span className={`font-serif text-[30px] leading-tight ${result.score === null ? "text-muted" : "text-primary"}`}>{result.score === null ? "–" : score(result.score)}</span>
          <span className="text-muted"> {t("out of {max}", { max: score(f.maxScore) })}</span>
        </p>
      </div>
      {older && <p className="mt-2 text-sm">{t("We haven't found a rule for {current} yet. The new one may be different.", { current: CURRENT_INTAKE })}</p>}

      {result.score !== null ? (
        <div className="mt-4 text-sm">
          <p className="font-semibold">{t("How we got it")}</p>
          <ul className="mt-1 space-y-1">
            {result.best.terms.map((x, i) => (
              <li key={i}>
                {n(x.term.weight)} × {gradeNumber(x.used!.grade, x.used!.slot.scale, locale)} = {score(x.points)}{" "}
                <span className="text-muted">({slotText(x.used!.slot, t)})</span>
              </li>
            ))}
            {result.best.option.constant ? <li>{constantText(result.best.option.constant, t, n)}</li> : null}
          </ul>
        </div>
      ) : (
        <div className="mt-4 space-y-1.5 text-sm">
          {result.best.terms.map((x, i) =>
            x.used ? null : x.belowMin ? (
              <p key={i} className="font-semibold text-magenta">
                {t("Your {grade} ({name}) is under this university's minimum of {min}, so it doesn't count.", {
                  grade: gradeNumber(x.belowMin.grade, x.belowMin.slot.scale, locale),
                  name: slotText(x.belowMin.slot, t),
                  min: n(x.belowMin.min),
                })}
              </p>
            ) : (
              <p key={i}>
                <span className="font-semibold">{x.term.anyOf.length === 1 ? t("You still need:") : t("You still need one of:")}</span>{" "}
                {x.term.anyOf.map((input) => inputText(input, f.universityId, t)).join("; ")}
              </p>
            ),
          )}
          {possible !== null && <p className="text-muted">{t("With top grades in everything you haven't entered: {score}.", { score: score(possible) })}</p>}
        </div>
      )}
      {used.some((u) => u.slot.scale === "six" && u.grade < 3) && (
        <p className="mt-3 text-sm font-semibold text-magenta">{t("This uses a grade under 3.00, which is a fail. Check if the university accepts it.")}</p>
      )}

      {f.cutoffs.length > 0 && <Cutoffs formula={f} score={result.score} />}
      {f.cutoffs.length === 0 && <p className="mt-4 text-sm text-muted">{t("We haven't found past lowest admitted scores for this one.")}</p>}

      <GradeTool formula={f} grades={grades} />

      <details className="mt-3 border-t border-line pt-3 text-sm">
        <summary className="cursor-pointer font-semibold hover:text-primary">{t("The formula, conditions and source")}</summary>
        <div className="mt-3 space-y-4">
          {f.options.map((o) => (
            <div key={o.id}>
              <p className="font-semibold">{t(o.label)}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {o.terms.map((term, i) => <li key={i}>{termText(term, f.universityId, t, n)}</li>)}
                {o.constant ? <li>{constantText(o.constant, t, n)}</li> : null}
              </ul>
            </div>
          ))}
          {f.options.length > 1 && <p className="text-muted">{t("We use the way that gives you the highest score.")}</p>}
          {f.notes.length > 0 && (
            <div>
              <p className="font-semibold">{t("Check these yourself")}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">{f.notes.map((x) => <li key={x}>{t(x)}</li>)}</ul>
            </div>
          )}
          <SourceLine evidence={f.evidence} />
        </div>
      </details>

      {programmes.length > 0 && (
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-sm">
          {programmes.map((p) => (
            <Link key={p.id} href={`/programmes/${p.id}`} className="font-semibold text-primary underline underline-offset-2 hover:text-primary-hover">
              {t("See {programme}", { programme: programmeName(p, t) })}
            </Link>
          ))}
        </p>
      )}
    </li>
  );
}

/** "0.45 above the lowest admitted score in 2026": where a score stands, never what it will lead to. */
function Difference({ score, cutoff }: { score: number; cutoff: ScoreCutoff }) {
  const t = useScoreT();
  const locale = useLocale();
  const d = differenceFrom(score, cutoff);
  const vars = { n: scoreNumber(Math.abs(d), locale), year: startYear(cutoff.academicYear) };
  return <>{d === 0 ? t("The same as the lowest admitted score in {year}", vars) : d > 0 ? t("{n} above the lowest admitted score in {year}", vars) : t("{n} below the lowest admitted score in {year}", vars)}</>;
}

function Cutoffs({ formula: f, score }: { formula: ScoreFormula; score: number | null }) {
  const t = useScoreT();
  const locale = useLocale();
  const rows = [...f.cutoffs].sort((a, b) => b.academicYear.localeCompare(a.academicYear));
  const evidence = [...new Map(rows.flatMap((c) => c.evidence).map((e) => [e.url, e])).values()];
  const row = (c: ScoreCutoff, i: number) => (
    <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2">
      <span className="min-w-0 flex-1 basis-[200px]">
        <span className="font-semibold">{t(c.specialty)}</span>, {c.academicYear}
        <span className="block text-muted">{cutoffText(c, t)}</span>
        {score !== null && <span className="block"><Difference score={score} cutoff={c} /></span>}
      </span>
      <span className="font-serif text-lg font-bold">{scoreNumber(c.score, locale)}</span>
    </li>
  );
  return (
    <div className="mt-4 rounded-[18px] bg-sand p-4 text-sm">
      <p className="font-semibold">{t("Past lowest admitted scores")}</p>
      <p className="mt-1 text-muted">{t("These are past results, not a prediction. The lowest score changes every year with the applicants and the places, and the formula may have been different.")}</p>
      <ul className="mt-2 divide-y divide-line">{rows.slice(0, ROWS).map(row)}</ul>
      {rows.length > ROWS && (
        <details className="border-t border-line pt-2">
          <summary className="cursor-pointer font-semibold text-primary">{t("Show the other {n}", { n: rows.length - ROWS })}</summary>
          <ul className="mt-1 divide-y divide-line">{rows.slice(ROWS).map(row)}</ul>
        </details>
      )}
      {evidence.length <= 2 ? (
        <div className="mt-3"><SourceLine evidence={evidence} /></div>
      ) : (
        <details className="mt-3">
          <summary className="cursor-pointer font-semibold text-primary">{t("Sources for these scores ({n})", { n: evidence.length })}</summary>
          <div className="mt-2"><SourceLine evidence={evidence} /></div>
        </details>
      )}
    </div>
  );
}

/** For a score with one grade missing: the lowest grade that reaches a target. */
function GradeTool({ formula: f, grades }: { formula: ScoreFormula; grades: Grades }) {
  const t = useScoreT();
  const locale = useLocale();
  const id = useId();
  const slots = finishingSlots(f, grades);
  const suggested = [...f.cutoffs].sort((a, b) => b.academicYear.localeCompare(a.academicYear))[0];
  const [chosen, setChosen] = useState("");
  const [typed, setTyped] = useState<string | null>(null);
  if (slots.length === 0) return null;

  const slot = slots.find((s) => slotKey(s) === chosen) ?? slots[0];
  const text = typed ?? (suggested ? scoreNumber(suggested.score, locale) : "");
  const target = /^\d+([.,]\d+)?$/.test(text.trim()) ? Number(text.trim().replace(",", ".")) : null;
  const answer = target === null ? null : gradeNeeded(f, grades, slotKey(slot), target);
  const name = slotText(slot, t);

  return (
    <details className="mt-3 border-t border-line pt-3 text-sm">
      <summary className="cursor-pointer font-semibold hover:text-primary">{t("What grade do I need?")}</summary>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <label className="min-w-0">
          <span className={labelClass}>{t("The grade you don't have yet")}</span>
          <select className={selectClass} value={slotKey(slot)} onChange={(e) => setChosen(e.target.value)}>
            {slots.map((s) => <option key={slotKey(s)} value={slotKey(s)}>{slotText(s, t)}</option>)}
          </select>
        </label>
        <label className="min-w-0">
          <span className={labelClass}>{t("The score you want")}</span>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            maxLength={8}
            className={inputClass}
            value={text}
            onChange={(e) => {
              const next = acceptNumberText(e.target.value, { min: 0, max: 1000, decimals: 3 });
              if (next !== null) setTyped(next);
            }}
            aria-describedby={typed === null && suggested ? `${id}-hint` : undefined}
          />
        </label>
      </div>
      {typed === null && suggested && (
        <p id={`${id}-hint`} className="mt-2 text-muted">
          {t("We filled in a past lowest score: {what}. You can change it.", { what: [t(suggested.specialty), suggested.academicYear, cutoffText(suggested, t)].filter(Boolean).join(", ") })}
        </p>
      )}
      <p aria-live="polite" className="mt-3 rounded-full bg-primary/5 px-4 py-3 font-semibold">
        {answer === null || target === null
          ? t("Enter a score to see the grade you need.")
          : answer.status === "needs"
            ? t("You need at least {grade} ({name}) for a score of {target}.", { grade: gradeNumber(answer.grade, slot.scale, locale), name, target: scoreNumber(target, locale) })
            : answer.status === "out_of_reach"
              ? t("This grade alone can't bring you to {target}. The highest score with it is {best}.", { target: scoreNumber(target, locale), best: scoreNumber(answer.best, locale) })
              : answer.status === "reached"
                ? t("Your other grades already reach this score.")
                : t("Fill in your other grades first.")}
      </p>
    </details>
  );
}
