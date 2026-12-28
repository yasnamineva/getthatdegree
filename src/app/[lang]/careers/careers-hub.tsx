"use client";

import { useMemo, useState } from "react";
import Link from "@/components/link";
import { Icon } from "@/components/icons";
import { Photo } from "@/components/photo";
import { Button } from "@/components/ui";
import { useT } from "@/i18n/client";
import { careers, outlookLabels, valueLabels, type WorkValue } from "@/lib/careers";
import { matchCareers, taskMix, type CareerMatch, type FitBand } from "@/lib/career-match";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";
import type { CareerPrefs } from "@/lib/types";
import { TaskMixBar } from "./task-mix-bar";
import { RankMove, WhatIfPanel } from "./what-if";

const bandStyles: Record<FitBand, { label: string; className: string }> = {
  strong: { label: "Strong fit", className: "bg-primary text-white" },
  good: { label: "Good fit", className: "bg-page text-primary" },
  explore: { label: "Worth exploring", className: "bg-sand text-foreground/80" },
};

export function CareersHub() {
  const hydrated = useHydrated();
  const t = useT();
  const state = useStudent();
  const [view, setView] = useState<"matches" | "saved" | "all">("matches");
  // While exploring "what if", matches use a draft of the answers; saved answers stay put.
  const [draft, setDraft] = useState<CareerPrefs | null>(null);
  const prefs = draft ?? state.careerPrefs;
  const matches = useMemo(() => matchCareers(state.assessment, prefs, state.details.grades), [state.assessment, prefs, state.details.grades]);
  const baseline = useMemo(() => {
    if (!draft) return null;
    const saved = matchCareers(state.assessment, state.careerPrefs, state.details.grades);
    return new Map(saved.slice(0, 12).map((m, i) => [m.career.id, i]));
  }, [draft, state.assessment, state.careerPrefs, state.details.grades]);
  const changed = !!draft && JSON.stringify(draft) !== JSON.stringify(state.careerPrefs);
  const moveOf = (id: string, index: number): number | "new" | undefined => {
    if (!baseline || !changed || view !== "matches") return undefined;
    const before = baseline.get(id);
    return before === undefined ? "new" : before - index;
  };

  if (!hydrated) return <div className="h-[600px] animate-pulse rounded-[18px] bg-white/60" />;

  const ready = state.assessment || state.careerPrefs;
  if (!ready) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <StartCard
          photo="garden-notes"
          title={t("Discover your interests")}
          text={t("48 quick statements about what you enjoy. Interests are the strongest signal for a good career fit.")}
          href="/discover/assessment"
          cta={t("Start Discover")}
        />
        <StartCard
          photo="group-table"
          title={t("Values and work style")}
          text={t("Three short questions about what matters to you, how you like to work and how you want to study.")}
          href="/careers/quiz"
          cta={t("Take the career quiz")}
        />
      </div>
    );
  }

  const list =
    view === "saved"
      ? matches.filter((m) => state.savedCareers.includes(m.career.id))
      : view === "all"
        ? [...matches].sort((a, b) => a.career.title.localeCompare(b.career.title))
        : matches.slice(0, 12);

  return (
    <div className="space-y-8">
      {(!state.assessment || !state.careerPrefs) && (
        <p className="flex flex-wrap items-center gap-3 rounded-[18px] bg-primary/[0.07] px-5 py-4 text-sm">
          <Icon name="sparkle" className="h-5 w-5 shrink-0 text-primary" />
          <span className="flex-1">
            {state.assessment
              ? t("Add your values and work style to sharpen these matches.")
              : t("These matches don't know your interests yet. Take Discover for much better results.")}
          </span>
          <Link href={state.assessment ? "/careers/quiz" : "/discover/assessment"} className="font-semibold text-primary underline underline-offset-2">
            {state.assessment ? t("Take the career quiz") : t("Start Discover")}
          </Link>
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex rounded-full border border-line bg-background p-1" role="group" aria-label={t("Show")}>
          {(
            [
              ["matches", t("Your top matches")],
              ["saved", `${t("Saved")} (${state.savedCareers.length})`],
              ["all", `${t("All careers")} (${careers.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${view === id ? "bg-navy text-white" : "hover:text-primary"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {state.careerPrefs && (
            <button
              type="button"
              aria-expanded={!!draft}
              onClick={() => {
                setDraft(draft ? null : state.careerPrefs);
                setView("matches");
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-semibold transition-colors ${
                draft ? "border-navy bg-navy text-white" : "border-control hover:border-primary hover:text-primary"
              }`}
            >
              <Icon name="compass" className="h-4 w-4" /> {t("What if…?")}
            </button>
          )}
          {state.careerPrefs && !draft && (
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={state.careerPrefs.futureLens}
                onChange={(e) => studentActions.saveCareerPrefs({ ...state.careerPrefs!, futureLens: e.target.checked })}
                className="h-4 w-4 accent-primary"
              />
              {t("Future-proof lens")}
            </label>
          )}
          <Link href="/careers/quiz" className="font-semibold text-primary underline underline-offset-2">
            {t("Edit answers")}
          </Link>
          {state.savedCareers.length >= 2 && (
            <Link href={`/careers/compare?ids=${state.savedCareers.slice(0, 3).join(",")}`} className="font-semibold text-primary underline underline-offset-2">
              {t("Compare saved")}
            </Link>
          )}
        </div>
      </div>

      {draft && (
        <WhatIfPanel
          draft={draft}
          changed={changed}
          onChange={setDraft}
          onReset={() => setDraft(state.careerPrefs)}
          onKeep={() => {
            studentActions.saveCareerPrefs({ ...draft, completedAt: new Date().toISOString().slice(0, 10) });
            setDraft(null);
          }}
        />
      )}

      {list.length === 0 ? (
        <p className="rounded-[12px] border border-dashed border-control bg-background p-8 text-center text-muted">{t("Save careers with the bookmark to compare them later.")}</p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {list.map((m, i) => (
            <CareerCard key={m.career.id} match={m} index={i} saved={state.savedCareers.includes(m.career.id)} move={moveOf(m.career.id, i)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function StartCard({ photo, title, text, href, cta }: { photo: string; title: string; text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[18px] bg-background">
      <Photo id={photo} sizes="(min-width: 768px) 580px, 100vw" className="h-56 md:h-64" />
      <div className="flex flex-1 flex-col p-7 md:p-8">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <p className="mt-2 flex-1 leading-[1.6] text-muted">{text}</p>
        <div className="mt-6">
          <Button href={href} variant="solid">
            {cta}
          </Button>
        </div>
      </div>
    </div>
  );
}

function CareerCard({ match: m, index, saved, move }: { match: CareerMatch; index: number; saved: boolean; move?: number | "new" }) {
  const t = useT();
  const c = m.career;
  const band = bandStyles[m.band];
  return (
    <li
      className="rise-in flex flex-col rounded-[12px] border border-line bg-background p-6 transition-all duration-200 hover:shadow-[0_10px_24px_-12px_rgba(43,45,74,0.45)]"
      style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${band.className}`}>{t(band.label)}</span>
          {move !== undefined && <RankMove move={move} />}
        </span>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? t("Remove from saved") : t("Save career")}
          onClick={() => studentActions.toggleSavedCareer(c.id)}
          className={`rounded-full p-1.5 transition-colors ${saved ? "text-magenta" : "text-muted hover:text-primary"}`}
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6}>
            <path d="M6 3h12v18l-6-4-6 4z" />
          </svg>
        </button>
      </div>
      <h3 className="mt-3 font-serif text-[22px] font-bold leading-tight">
        <Link href={`/careers/${c.id}`} className="hover:text-primary-hover">
          {t(c.title)}
        </Link>
      </h3>
      <p className="mt-2 text-[15px] leading-[1.55] text-foreground/80">{t(c.summary)}</p>
      {m.why.length > 0 && (
        <ul className="mt-4 space-y-1 text-sm">
          {m.why.slice(0, 3).map((w) => (
            <li key={w.key} className="flex gap-2">
              <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="flex-1">
              {w.key === "values" && w.vars
                ? `${t("Offers what you value")}: ${w.vars.values
                    .split(",")
                    .map((v) => t(valueLabels[v as WorkValue].label).toLowerCase())
                    .join(", ")}`
                : w.key === "subjects" && w.vars
                  ? t(w.detail, { subjects: w.vars.subjects.split(", ").map((x) => t(x)).join(", ") })
                  : t(w.detail, w.vars)}
              </span>
              <span className="shrink-0 tabular-nums text-xs text-muted" title={t("Share of this match")}>
                {Math.round(w.share * 100)}%
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-5">
        <TaskMixBar mix={taskMix(c)} compact />
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span>
            {t("Outlook in Bulgaria")}: <strong className="text-foreground">{t(outlookLabels[c.outlook.bg])}</strong>
          </span>
          <span>{t(c.route === "vocational" ? "Vocational route" : c.route === "both" ? "University or vocational" : "University route")}</span>
        </p>
      </div>
    </li>
  );
}
