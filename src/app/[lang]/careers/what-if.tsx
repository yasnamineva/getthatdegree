"use client";

// "What if…?" (ROADMAP §14, after Xello / CareerExplorer): move the work-style
// sliders, values and future lens and watch the matches re-rank live, without
// touching the saved answers until the student keeps them.

import type { CSSProperties } from "react";
import { Icon } from "@/components/icons";
import { useT } from "@/i18n/client";
import { styleScales, valueLabels, type WorkValue } from "@/lib/careers";
import type { CareerPrefs } from "@/lib/types";

const allValues = Object.keys(valueLabels) as WorkValue[];

export function WhatIfPanel({
  draft,
  changed,
  onChange,
  onKeep,
  onReset,
}: {
  draft: CareerPrefs;
  changed: boolean;
  onChange: (next: CareerPrefs) => void;
  onKeep: () => void;
  onReset: () => void;
}) {
  const t = useT();
  const toggleValue = (v: WorkValue) => {
    const has = draft.values.includes(v);
    if (!has && draft.values.length >= 3) return;
    onChange({ ...draft, values: has ? draft.values.filter((x) => x !== v) : [...draft.values, v] });
  };

  return (
    <section className="rise-in rounded-[18px] border border-line bg-background p-6 sm:p-8" aria-label={t("What if…?")}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-serif text-2xl font-bold">
            <Icon name="compass" className="h-6 w-6 text-magenta" /> {t("What if…?")}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted">
            {t("Try different answers and watch your matches move. Nothing is saved unless you keep it.")}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={!changed}
            className="rounded-full border border-control px-4 py-2 text-sm font-semibold transition-colors hover:border-control disabled:opacity-40"
          >
            {t("Reset")}
          </button>
          <button
            type="button"
            onClick={onKeep}
            disabled={!changed}
            className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
          >
            {t("Keep these answers")}
          </button>
        </div>
      </div>

      <div className="mt-7 grid gap-x-10 gap-y-6 md:grid-cols-2">
        {styleScales.map((s) => (
          <label key={s.key} className="block">
            <span className="text-sm font-semibold">{t(s.title)}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={draft.style[s.key]}
              onChange={(e) => onChange({ ...draft, style: { ...draft.style, [s.key]: Number(e.target.value) } })}
              className="range mt-2 w-full"
              style={{ "--fill": `${draft.style[s.key] * 100}%` } as CSSProperties}
            />
            <span className="mt-1 flex justify-between gap-4 text-xs text-muted">
              <span>{t(s.left)}</span>
              <span className="text-right">{t(s.right)}</span>
            </span>
          </label>
        ))}
      </div>

      <div className="mt-7">
        <p className="text-sm font-semibold">
          {t("What matters most")} <span className="font-normal text-muted">({t("up to 3")})</span>
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {allValues.map((v) => {
            const on = draft.values.includes(v);
            return (
              <button
                key={v}
                type="button"
                aria-pressed={on}
                onClick={() => toggleValue(v)}
                disabled={!on && draft.values.length >= 3}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors disabled:opacity-40 ${
                  on ? "border-navy bg-navy text-white" : "border-control hover:border-primary hover:text-primary"
                }`}
              >
                {t(valueLabels[v].label)}
              </button>
            );
          })}
        </div>
      </div>

      <label className="mt-6 flex cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" checked={draft.futureLens} onChange={(e) => onChange({ ...draft, futureLens: e.target.checked })} className="h-4 w-4 accent-primary" />
        {t("Future-proof lens")}
        <span className="text-muted">· {t("job demand and AI resilience count for more")}</span>
      </label>
    </section>
  );
}

/** Rank change badge shown on a card while exploring. */
export function RankMove({ move }: { move: number | "new" }) {
  const t = useT();
  if (move === 0) return null;
  const up = move === "new" || move > 0;
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${up ? "bg-[#1b6cb0]/10 text-[#1b6cb0]" : "bg-magenta/10 text-magenta"}`}>
      {move === "new" ? t("New in top 12") : move > 0 ? `▲ ${move}` : `▼ ${-move}`}
    </span>
  );
}
