"use client";

import { useState, type CSSProperties } from "react";
import { formatDate } from "@/lib/format";
import { prepTests, studyPlan } from "@/lib/test-prep";
import { shiftYears } from "@/lib/limits";
import { useToday } from "@/lib/use-today";
import { useLocale, useT } from "@/i18n/client";

const plannable = prepTests.filter((t) => t.planner);

const field =
  "h-12 w-full rounded-[18px] border border-white/30 bg-white/10 px-4 text-white transition-colors placeholder:text-white/50 hover:border-white/60 focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/30";
const label = "mb-2 block text-sm font-semibold text-white/80";

const verdicts = {
  done: { text: "You're already there", className: "bg-cyan text-ink" },
  comfortable: { text: "Comfortable", className: "bg-cyan text-ink" },
  tight: { text: "Tight but doable", className: "bg-amber text-ink" },
  unrealistic: { text: "Needs more time", className: "bg-magenta text-white" },
};

function defaultDate(today: string) {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 84);
  return d.toISOString().slice(0, 10);
}

/** Selectable scores on the test's scale, thinned on long scales to keep the dropdown usable. */
function scoreOptions(p: { min: number; max: number; step: number }) {
  const out: number[] = [];
  for (let v = p.min; v <= p.max + 1e-9; v += p.step) out.push(Math.round(v * 10) / 10);
  const stride = Math.ceil(out.length / 60);
  return out.filter((_, i) => i % stride === 0 || i === out.length - 1);
}

export function Planner() {
  const today = useToday();
  const t = useT();
  const locale = useLocale();
  const [testId, setTestId] = useState("ielts");
  const test = plannable.find((t) => t.id === testId)!;
  const p = test.planner!;
  const [current, setCurrent] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [date, setDate] = useState("");

  const scores = scoreOptions(p);
  const startIndex = Math.floor(scores.length * 0.45);
  const cur = current ?? scores[startIndex];
  const tgt = target ?? scores[Math.min(scores.length - 1, startIndex + Math.max(1, Math.round(scores.length * 0.15)))];
  const examDate = date || (today ? defaultDate(today) : "");
  const plan = today && examDate ? studyPlan(test, cur, tgt, examDate, today) : null;

  return (
    <div className="grid gap-10 lg:grid-cols-[340px_1fr] lg:gap-14">
      <div>
        <h2 className="font-serif text-[28px] font-semibold leading-[1.2] md:text-[34px]">{t("Plan your score")}</h2>
        <p className="mt-3 leading-[1.6] text-white/75">
          {t("Tell us where you are and where you need to be. We spread the preparation over the weeks you have.")}
        </p>
        <div className="mt-8 space-y-5">
          <label className="block">
            <span className={label}>{t("Test")}</span>
            <select
              className={`select ${field} [&>option]:text-ink`}
              value={testId}
              onChange={(e) => {
                setTestId(e.target.value);
                setCurrent(null);
                setTarget(null);
              }}
            >
              {plannable.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={label}>{t("Current estimate")}</span>
              <select className={`select ${field} [&>option]:text-ink`} value={cur} onChange={(e) => setCurrent(Number(e.target.value))}>
                {scores.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={label}>{t("Target")}</span>
              <select className={`select ${field} [&>option]:text-ink`} value={tgt} onChange={(e) => setTarget(Number(e.target.value))}>
                {scores.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block">
            <span className={label}>{t("Exam date")}</span>
            <input type="date" className={`${field} [color-scheme:dark]`} value={examDate} min={today ?? undefined} max={today ? shiftYears(today, 3) : undefined} onChange={(e) => setDate(e.target.value)} />
          </label>
        </div>
      </div>

      <div className="min-w-0">
        {plan && (
          <>
            <div className="flex flex-wrap items-center gap-4">
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${verdicts[plan.verdict].className}`}>{t(verdicts[plan.verdict].text)}</span>
              <p className="text-sm text-white/75">
                {plan.weeksAvailable === 1 ? t("1 week available") : t("{n} weeks available", { n: plan.weeksAvailable })} ·{" "}
                {t("about {n} weeks of focused study needed for +{gain}", { n: plan.weeksNeeded, gain: Math.round((tgt - cur) * 10) / 10 })}
              </p>
            </div>
            <ol className="relative mt-8 space-y-6 border-l border-white/20 pl-8">
              {plan.milestones.map((m, i) => (
                <li key={m.title} className="rise-in relative" style={{ "--i": i } as CSSProperties}>
                  <span
                    aria-hidden
                    className={`absolute -left-[41px] top-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 ${
                      i === plan.milestones.length - 1 ? "border-magenta bg-magenta" : "border-cyan bg-navy"
                    }`}
                  />
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan">
                    {t("Week {n}", { n: m.week })} · {formatDate(m.date, locale)}
                  </p>
                  <p className="mt-1 font-serif text-lg font-bold">{t(m.title)}</p>
                  <p className="mt-1 text-sm leading-[1.55] text-white/75">
                    {t(m.detail)}
                    {m.then.length > 0 && ` ${t("Then: {phases}.", { phases: m.then.map((x) => t(x).toLowerCase()).join(", ") })}`}
                  </p>
                </li>
              ))}
              <li className="relative">
                <span aria-hidden className="absolute -left-[43px] top-0 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-white text-[11px] font-bold text-navy">
                  ★
                </span>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan">{formatDate(examDate, locale)}</p>
                <p className="mt-1 font-serif text-lg font-bold">{test.name}</p>
              </li>
            </ol>
            <p className="mt-8 text-xs text-white/80">
              {t("Score gains are rough averages for regular, focused study; real progress varies a lot. Use official practice tests to check.")}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
