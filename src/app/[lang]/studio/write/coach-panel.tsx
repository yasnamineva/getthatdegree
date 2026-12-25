"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { useLocale, useT } from "@/i18n/client";
import { QaNotes } from "@/lib/agents/qa-notes";
import {
  aiUseStatement,
  COACH_FOCUSES,
  focusLabels,
  locateQuote,
  MAX_CHARS_FOR_COACH,
  MIN_WORDS_FOR_COACH,
  type CoachComment,
  type CoachFeedback,
  type CoachFocus,
} from "@/lib/essay-coach";
import type { Letter } from "@/lib/types";
import { countWords, letterText } from "@/lib/writing";

type Problem = "not_configured" | "busy" | "error" | "refusal" | null;

const kindStyles: Record<CoachComment["kind"], { label: string; className: string; icon: "check" | "alert" | "sparkle" }> = {
  strength: { label: "Works well", className: "bg-[#1b6cb0]/10 text-[#1b6cb0]", icon: "check" },
  issue: { label: "To work on", className: "bg-magenta/10 text-magenta", icon: "alert" },
  question: { label: "Think about", className: "bg-primary/10 text-primary", icon: "sparkle" },
};

function feedbackKey(id: string) {
  return `uniplatform:coach-feedback:${id}`;
}

function loadFeedback(id: string): CoachFeedback | null {
  try {
    return JSON.parse(sessionStorage.getItem(feedbackKey(id)) ?? "null");
  } catch {
    return null;
  }
}

/** Selects the quoted passage in whichever editor box contains it. */
export function reveal(quote: string) {
  for (const el of document.querySelectorAll<HTMLTextAreaElement>("textarea[data-letter-text]")) {
    const range = locateQuote(el.value, quote);
    if (!range) continue;
    el.focus({ preventScroll: true });
    el.setSelectionRange(range[0], range[1]);
    // Scroll the box so the selection is roughly in view.
    const ratio = range[0] / Math.max(el.value.length, 1);
    el.scrollTop = Math.max(0, el.scrollHeight * ratio - el.clientHeight / 3);
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
}

export function CoachPanel({ letter, save }: { letter: Letter; save: (patch: Partial<Letter>) => void }) {
  const t = useT();
  const locale = useLocale();
  const [focus, setFocus] = useState<CoachFocus>("overall");
  const [feedback, setFeedback] = useState<CoachFeedback | null>(() => loadFeedback(letter.id));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const [copied, setCopied] = useState(false);
  const text = letterText(letter);
  const words = countWords(text);
  const log = letter.aiLog ?? [];
  const fmt = (iso: string) => new Date(iso).toLocaleDateString(locale === "bg" ? "bg-BG" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const statement = aiUseStatement(log, fmt, t);
  const tooShort = words < MIN_WORDS_FOR_COACH;
  const tooLong = text.length > MAX_CHARS_FOR_COACH;

  async function run() {
    setBusy(true);
    setProblem(null);
    try {
      const response = await fetch("/api/essay-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: letter.kind, text, focus, programmeIds: letter.programmeIds, locale }),
      });
      const data = await response.json().catch(() => ({ error: "error" }));
      if (!response.ok) throw new Error(data.error ?? "error");
      setFeedback(data);
      try {
        sessionStorage.setItem(feedbackKey(letter.id), JSON.stringify(data));
      } catch {
        // Feedback just won't survive a refresh.
      }
      save({ aiLog: [...log, { at: new Date().toISOString(), focus, words, comments: data.comments.length }] });
    } catch (error) {
      const code = error instanceof Error ? error.message : "error";
      setProblem((["not_configured", "busy", "refusal"].includes(code) ? code : "error") as Problem);
    } finally {
      setBusy(false);
    }
  }

  const problems: Record<Exclude<Problem, null>, string> = {
    not_configured: t("The AI coach isn't switched on yet on this server. The automated checks still work."),
    busy: t("The coach is busy right now. Please try again in a few minutes."),
    error: t("Something went wrong. Please try again."),
    refusal: t("The coach couldn't give feedback on this text."),
  };

  return (
    <div className="space-y-4">
      <div className="rounded-[18px] bg-navy p-5 text-white">
        <p className="flex items-center gap-2 font-serif text-lg font-bold">
          <Icon name="sparkle" className="h-5 w-5 text-cyan" /> {t("Feedback, never ghost-writing")}
        </p>
        <p className="mt-2 text-sm leading-[1.55] text-white/80">
          {t("The AI coach points at your own sentences, explains how a reader will see them and asks questions. It never writes or rewrites text for you, and every use is logged so you can declare it honestly.")}
        </p>
      </div>

      <div className="rounded-[18px] border border-line bg-background p-5">
        <p className="font-serif font-bold">{t("What should it look at?")}</p>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={t("Feedback focus")}>
          {COACH_FOCUSES.map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={focus === f}
              onClick={() => setFocus(f)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                focus === f ? "border-navy bg-navy text-white" : "border-control hover:border-primary hover:text-primary"
              }`}
            >
              {t(focusLabels[f].label)}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs leading-[1.5] text-muted">{t(focusLabels[focus].hint)}</p>
        <button
          type="button"
          onClick={run}
          disabled={busy || tooShort || tooLong}
          className="mt-4 w-full rounded-[18px] bg-primary px-4 py-2.5 font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
        >
          {busy ? t("Reading your draft…") : feedback ? t("Get fresh feedback") : t("Get feedback")}
        </button>
        {tooShort && <p className="mt-2 text-xs text-muted">{t("Write at least {n} words first. The coach needs a draft to react to.", { n: MIN_WORDS_FOR_COACH })}</p>}
        {tooLong && <p className="mt-2 text-xs text-magenta">{t("This text is too long for the coach.")}</p>}
        {problem && (
          <p role="alert" className="mt-3 rounded-[18px] bg-magenta/10 px-3 py-2 text-sm text-magenta">
            {problems[problem]}
          </p>
        )}
      </div>

      {busy && <div className="h-40 animate-pulse rounded-[18px] bg-white/70" />}

      {feedback && !busy && (
        <div className="rise-in space-y-4">
          <div className="rounded-[18px] border border-line bg-background p-5 text-sm leading-[1.6]">
            <p>{feedback.summary}</p>
            {feedback.nextSteps.length > 0 && (
              <>
                <p className="mt-4 font-semibold">{t("Work on next")}</p>
                <ol className="mt-1.5 list-decimal space-y-1 pl-5">
                  {feedback.nextSteps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </>
            )}
            {feedback.cautions && <QaNotes notes={feedback.cautions} />}
          </div>

          {feedback.comments.length > 0 && (
            <ul className="space-y-3">
              {feedback.comments.map((c, i) => {
                const style = kindStyles[c.kind];
                return (
                  <li key={i} className="rise-in rounded-[18px] border border-line bg-background p-4 text-sm" style={{ "--i": i } as React.CSSProperties}>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${style.className}`}>
                      <Icon name={style.icon} className="h-3.5 w-3.5" /> {t(style.label)}
                    </span>
                    <button
                      type="button"
                      onClick={() => reveal(c.quote)}
                      title={t("Show in text")}
                      className="mt-2 block w-full border-l-2 border-plum/60 pl-3 text-left italic text-foreground/80 hover:border-primary hover:text-primary"
                    >
                      {locale === "bg" ? `„${c.quote}“` : `“${c.quote}”`}
                    </button>
                    <p className="mt-2 leading-[1.55]">{c.comment}</p>
                  </li>
                );
              })}
            </ul>
          )}

          {feedback.questions.length > 0 && (
            <div className="rounded-[18px] bg-primary/[0.06] p-5 text-sm">
              <p className="font-semibold">{t("Questions to think about")}</p>
              <ul className="mt-2 space-y-1.5">
                {feedback.questions.map((q) => (
                  <li key={q}>· {q}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="rounded-[18px] border border-line bg-background p-5 text-sm">
        <p className="font-serif font-bold">{t("AI use log")}</p>
        {log.length === 0 ? (
          <p className="mt-1.5 text-muted">{t("No AI feedback used on this text yet.")}</p>
        ) : (
          <ul className="mt-2 space-y-1 text-foreground/80">
            {[...log].reverse().map((e) => (
              <li key={e.at} className="flex justify-between gap-3">
                <span>
                  {fmt(e.at)} · {t(focusLabels[e.focus].label)}
                </span>
                <span className="shrink-0 text-muted">{t("{n} words", { n: e.words })}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.1em] text-plum">{t("Your AI-use statement")}</p>
        <p className="mt-1.5 rounded-[18px] bg-sand/70 p-3 leading-[1.55]">{statement}</p>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(statement);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              // Clipboard blocked; the text is visible to copy by hand.
            }
          }}
          className="mt-2 font-semibold text-primary hover:underline"
        >
          {copied ? t("Copied") : t("Copy statement")}
        </button>
        <p className="mt-2 text-xs text-muted">{t("Many universities ask whether you used AI. Paste this where they do, and check their rules.")}</p>
      </div>
    </div>
  );
}
