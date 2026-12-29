"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import Link from "@/components/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { ArrowIcon } from "@/components/ui";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { textLimits } from "@/lib/limits";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";
import type { Letter } from "@/lib/types";
import { brainstorm, checkLetter, countWords, formats, letterText, type Check } from "@/lib/writing";
import { useLocale, useT } from "@/i18n/client";
import { CoachPanel } from "./coach-panel";
import { ReviewShare } from "./review-share";

const MAX_VERSIONS = 20;
const checkStyles: Record<Check["level"], { icon: "check" | "sparkle" | "alert"; className: string }> = {
  good: { icon: "check", className: "text-[#1b6cb0] bg-[#1b6cb0]/10" },
  tip: { icon: "sparkle", className: "text-primary bg-primary/10" },
  warning: { icon: "alert", className: "text-magenta bg-magenta/10" },
};

export function Editor() {
  const hydrated = useHydrated();
  const params = useSearchParams();
  const state = useStudent();
  const t = useT();
  if (!hydrated) return <div className="h-[640px] animate-pulse rounded-[18px] bg-white/60" />;
  const letter = state.letters.find((l) => l.id === params.get("id"));
  if (!letter) {
    return (
      <div className="rounded-[18px] border border-line bg-background p-10 text-center">
        <h1 className="font-serif text-3xl font-semibold">{t("Document not found")}</h1>
        <p className="mt-3 text-muted">{t("It may have been deleted, or it was created on another device.")}</p>
        <Link href="/studio" className="mt-6 inline-block font-semibold text-primary underline underline-offset-4">
          {t("Back to the Writing Studio")}
        </Link>
      </div>
    );
  }
  return <LetterEditor key={letter.id} letter={letter} />;
}

function LetterEditor({ letter }: { letter: Letter }) {
  const state = useStudent();
  const t = useT();
  const locale = useLocale();
  const num = (n: number) => n.toLocaleString(locale === "bg" ? "bg-BG" : "en-GB");
  const [tab, setTab] = useState<"brainstorm" | "checks" | "coach" | "history">("brainstorm");
  const format = formats[letter.kind];
  const text = letterText(letter);
  const words = countWords(text);
  const checks = useMemo(() => checkLetter(letter, state.details.activities, t, locale), [letter, state.details.activities, t, locale]);
  const warnings = checks.filter((c) => c.level === "warning").length;

  const save = (patch: Partial<Letter>) => studentActions.saveLetter({ ...letter, ...patch, updatedAt: new Date().toISOString() });
  const linkable = [...new Set([...state.applications.map((a) => a.programmeId), ...state.shortlist])].filter(
    (id) => getProgramme(id) && !letter.programmeIds.includes(id),
  );

  const limit = format.maxChars
    ? { value: text.length, max: format.maxChars, unit: t("characters") }
    : format.maxWords
      ? { value: words, max: format.maxWords, unit: t("words") }
      : null;
  const fill = limit ? Math.min(100, (limit.value / limit.max) * 100) : 0;

  function snapshot() {
    if (!text.trim()) return;
    save({ versions: [...letter.versions, { at: new Date().toISOString(), body: text }].slice(-MAX_VERSIONS) });
    setTab("history");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="min-w-0 space-y-5">
        <Link href="/studio" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-primary">
          <ArrowIcon className="h-4 w-4 rotate-180" /> {t("All documents")}
        </Link>

        <div className="rounded-[18px] border border-line bg-background shadow-soft">
          <div className="border-b border-line p-6 sm:px-10 sm:pt-8">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-plum">{t(format.label)}</p>
            <input
              aria-label={t("Document title")}
              maxLength={textLimits.title}
              value={letter.title}
              onChange={(e) => save({ title: e.target.value })}
              className="mt-1 w-full bg-transparent font-serif text-[28px] font-bold leading-tight focus:outline-none md:text-[32px]"
            />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {letter.programmeIds.map((id) => {
                const p = getProgramme(id);
                if (!p) return null;
                return (
                  <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-primary/[0.08] py-1 pl-3 pr-1.5 text-sm text-primary">
                    {uniName(getUniversity(p.universityId).name, t)} · {programmeName(p, t)}
                    <button
                      type="button"
                      aria-label={t("Unlink {programme}", { programme: programmeName(p, t) })}
                      onClick={() => save({ programmeIds: letter.programmeIds.filter((x) => x !== id) })}
                      className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-primary/15"
                    >
                      ×
                    </button>
                  </span>
                );
              })}
              {linkable.length > 0 && (
                <select
                  aria-label={t("Link to a programme")}
                  value=""
                  onChange={(e) => e.target.value && save({ programmeIds: [...letter.programmeIds, e.target.value] })}
                  className="select h-8 rounded-full border border-dashed border-primary/60 bg-transparent pl-3 text-sm text-primary"
                >
                  <option value="">+ {t("Link to a programme")}</option>
                  {linkable.map((id) => {
                    const p = getProgramme(id)!;
                    return (
                      <option key={id} value={id}>
                        {uniName(getUniversity(p.universityId).name, t)} · {programmeName(p, t)}
                      </option>
                    );
                  })}
                </select>
              )}
              {letter.programmeIds.length === 0 && linkable.length === 0 && (
                <span className="text-sm text-muted">
                  <Link href="/wizard" className="text-primary underline underline-offset-2">
                    {t("Shortlist programmes")}
                  </Link>{" "}
                  {t("to link this text to them.")}
                </span>
              )}
            </div>
          </div>

          <div className="p-6 sm:px-10">
            {format.sections ? (
              <div className="space-y-8">
                {format.sections.map((s, i) => {
                  const value = letter.notes[`section:${s.id}`] ?? "";
                  return (
                    <label key={s.id} className="block">
                      <span className="flex items-baseline justify-between gap-4">
                        <span className="font-serif text-lg font-bold">
                          {i + 1}. {t(s.label)}
                        </span>
                        <span className={`shrink-0 text-xs ${s.minChars && value.length < s.minChars ? "text-muted" : "text-[#1b6cb0]"}`}>
                          {t("{n} chars", { n: value.length })}
                          {s.minChars ? ` / ${t("min {n}", { n: s.minChars })}` : ""}
                        </span>
                      </span>
                      <textarea
                        data-letter-text
                        maxLength={textLimits.section}
                        value={value}
                        onChange={(e) => save({ notes: { ...letter.notes, [`section:${s.id}`]: e.target.value } })}
                        rows={7}
                        className="mt-3 w-full resize-y rounded-[12px] border border-control bg-background p-4 text-[17px] leading-[1.75] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                      />
                    </label>
                  );
                })}
              </div>
            ) : (
              <textarea
                data-letter-text
                aria-label={t("Your text")}
                maxLength={textLimits.letter}
                value={letter.body}
                onChange={(e) => save({ body: e.target.value })}
                placeholder={t("Start writing. Use the brainstorm on the right if you're stuck.")}
                rows={22}
                className="min-h-[480px] w-full resize-y bg-transparent text-[17px] leading-[1.8] placeholder:text-muted/70 focus:outline-none"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-b-[8px] border-t border-line bg-sand/60 px-6 py-4 sm:px-10">
            {limit ? (
              <div className="min-w-[200px] flex-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className={limit.value > limit.max ? "text-magenta" : ""}>
                    {num(limit.value)} / {num(limit.max)} {limit.unit}
                  </span>
                  <span className="text-muted">{t("{n} words", { n: words })}</span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-black/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${limit.value > limit.max ? "bg-magenta" : fill > 85 ? "bg-amber" : "bg-primary"}`}
                    style={{ width: `${fill}%` }}
                  />
                </div>
              </div>
            ) : (
              <span className="flex-1 text-sm text-muted">{t("{n} words", { n: words })}</span>
            )}
            <span className="text-xs text-muted">{t("Saved automatically")}</span>
            <button
              type="button"
              onClick={snapshot}
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold transition-colors hover:bg-primary hover:text-white"
            >
              {t("Save version")}
            </button>
          </div>
        </div>

        <ReviewShare letter={letter} />
      </div>

      <aside className="lg:sticky lg:top-32 lg:self-start">
        <div className="flex rounded-full border border-line bg-background p-1" role="tablist">
          {(
            [
              ["brainstorm", t("Brainstorm")],
              ["checks", `${t("Checks")}${warnings ? ` (${warnings})` : ""}`],
              ["coach", t("AI coach")],
              ["history", t("History")],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`flex-1 whitespace-nowrap rounded-full px-2 py-1.5 text-[13px] font-semibold transition-colors ${tab === id ? "bg-navy text-white" : "hover:text-primary"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div key={tab} className="rise-in mt-5 space-y-4">
          {tab === "brainstorm" && (
            <>
              {brainstorm[letter.kind].map((b) => (
                <label key={b.id} className="block rounded-[12px] border border-line bg-background p-5">
                  <span className="font-serif font-bold">{t(b.prompt)}</span>
                  <span className="mt-1 block text-xs text-muted">{t(b.hint)}</span>
                  <textarea
                    rows={3}
                    maxLength={textLimits.note}
                    value={letter.notes[b.id] ?? ""}
                    onChange={(e) => save({ notes: { ...letter.notes, [b.id]: e.target.value } })}
                    className="mt-3 w-full resize-y rounded-[12px] border border-control p-3 text-sm leading-[1.6] focus:border-primary focus:outline-none"
                  />
                </label>
              ))}
              {state.details.activities.length > 0 && (
                <div className="rounded-[12px] bg-primary/[0.06] p-5 text-sm">
                  <p className="font-semibold">{t("From your profile")}</p>
                  <ul className="mt-2 space-y-1 text-foreground/80">
                    {state.details.activities.filter((a) => a.title).map((a) => (
                      <li key={a.id}>· {a.title}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="rounded-[12px] border border-line bg-background p-5 text-sm">
                <p className="font-serif font-bold">{t("A structure that works")}</p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-foreground/80">
                  {format.structure.map((s) => (
                    <li key={s}>{t(s)}</li>
                  ))}
                </ol>
                {format.source && (
                  <a href={format.source} target="_blank" rel="noreferrer" className="mt-3 inline-block text-primary underline underline-offset-2">
                    {t("Official guidance")}
                  </a>
                )}
              </div>
            </>
          )}

          {tab === "checks" && (
            <>
              <ul className="space-y-3">
                {checks.map((c, i) => (
                  <li key={c.title} className="rise-in flex gap-3 rounded-[12px] border border-line bg-background p-4" style={{ "--i": i } as React.CSSProperties}>
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${checkStyles[c.level].className}`}>
                      <Icon name={checkStyles[c.level].icon} className="h-4 w-4" />
                    </span>
                    <span className="text-sm">
                      <span className="block font-semibold">{c.title}</span>
                      {c.detail && <span className="mt-0.5 block leading-[1.5] text-muted">{c.detail}</span>}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted">
                {t("Automated checks for length, clichés, tailoring, evidence and readability. They don't judge content; an adviser review can.")}
              </p>
              <Link href="/advisers" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                {t("Request a human review")} <ArrowIcon className="h-4 w-4" />
              </Link>
            </>
          )}

          {tab === "coach" && <CoachPanel letter={letter} save={save} />}

          {tab === "history" && (
            <>
              {letter.versions.length === 0 ? (
                <p className="rounded-[18px] border border-dashed border-control bg-background p-5 text-sm text-muted">
                  {t('No saved versions yet. Use "Save version" before big rewrites.')}
                </p>
              ) : (
                <ul className="space-y-3">
                  {[...letter.versions].reverse().map((v) => (
                    <li key={v.at} className="rounded-[18px] border border-line bg-background p-4 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-semibold">
                          {new Date(v.at).toLocaleString(locale === "bg" ? "bg-BG" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </span>
                        <span className="text-muted">{t("{n} words", { n: countWords(v.body) })}</span>
                      </div>
                      <p className="mt-2 line-clamp-3 text-muted">{v.body}</p>
                      {!format.sections && (
                        <button
                          type="button"
                          onClick={() => confirm(t("Replace the current text with this version?")) && save({ body: v.body })}
                          className="mt-2 font-semibold text-primary hover:underline"
                        >
                          {t("Restore")}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
