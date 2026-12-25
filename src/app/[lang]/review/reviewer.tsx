"use client";

// The reviewer's side of a review link: read the shared draft, select a
// passage and comment on it. No account needed; the link is the key.

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { inputClass, labelClass } from "@/components/form";
import { useLocale, useT } from "@/i18n/client";
import { locateQuote } from "@/lib/essay-coach";
import { formatDate } from "@/lib/format";
import { isToken, type ReviewComment, type ReviewSnapshot } from "@/lib/review";
import { formats } from "@/lib/writing";
import { ReferenceGuide } from "./reference-guide";
import type { LetterKind } from "@/lib/types";

const NAME_KEY = "uniplatform:reviewer-name";

export function Reviewer() {
  const t = useT();
  const token = useSearchParams().get("t");
  const [snapshot, setSnapshot] = useState<ReviewSnapshot | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "not_found" | "not_configured" | "error">("loading");

  useEffect(() => {
    if (!isToken(token)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus("not_found");
      return;
    }
    fetch(`/api/review/${token}`)
      .then(async (r) => {
        const data = await r.json().catch(() => ({ error: "error" }));
        if (!r.ok) throw new Error(data.error);
        setSnapshot(data);
        setStatus("ready");
      })
      .catch((e: Error) => setStatus(e.message === "not_found" || e.message === "not_configured" ? e.message : "error"));
  }, [token]);

  if (status === "loading") return <div className="h-[640px] animate-pulse rounded-[18px] bg-white/60" />;
  if (status !== "ready" || !snapshot || !token) {
    const text = {
      not_found: t("This review link doesn't exist, has expired or was withdrawn. Ask the student for a new one."),
      not_configured: t("Review links aren't switched on yet on this server."),
      error: t("Something went wrong. Please try again."),
    }[status === "ready" ? "error" : status];
    return (
      <div className="rounded-[18px] border border-line bg-background p-10 text-center">
        <h1 className="font-serif text-3xl font-semibold">{t("Review link unavailable")}</h1>
        <p className="mt-3 text-muted">{text}</p>
      </div>
    );
  }
  return <Review token={token} snapshot={snapshot} onComment={(c) => setSnapshot({ ...snapshot, comments: [...snapshot.comments, c] })} />;
}

function Review({ token, snapshot, onComment }: { token: string; snapshot: ReviewSnapshot; onComment: (c: ReviewComment) => void }) {
  const t = useT();
  const locale = useLocale();
  const textRef = useRef<HTMLDivElement>(null);
  const [quote, setQuote] = useState("");
  const [comment, setComment] = useState("");
  const [author, setAuthor] = useState(() => {
    try {
      return localStorage.getItem(NAME_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const format = formats[snapshot.kind as LetterKind];
  const who = snapshot.studentName || t("a student");

  function captureSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !textRef.current?.contains(selection.anchorNode)) return;
    const text = selection.toString().trim();
    if (text.length >= 3) setQuote(text.slice(0, 600));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      localStorage.setItem(NAME_KEY, author.trim());
    } catch {
      // Name just won't be remembered.
    }
    const response = await fetch(`/api/review/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quote: quote || null, comment, author }),
    });
    const data = await response.json().catch(() => ({ error: "error" }));
    setBusy(false);
    if (!response.ok) {
      setError(data.error === "bad_quote" ? t("That passage isn't in the text. Select it again.") : t("Something went wrong. Please try again."));
      return;
    }
    onComment(data);
    setComment("");
    setQuote("");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="min-w-0">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-plum">{format ? t(format.label) : t("Draft")}</p>
        <h1 className="mt-1 font-serif text-[32px] font-semibold leading-tight">{snapshot.title}</h1>
        <p className="mt-2 text-sm text-muted">
          {t("Shared by {name} for your feedback. Link valid until {date}.", { name: who, date: formatDate(snapshot.expiresAt.slice(0, 10), locale) })}
        </p>
        {snapshot.message && (
          <p className="mt-5 rounded-[18px] bg-primary/[0.07] px-5 py-4 text-[15px] leading-[1.6]">
            <span className="font-semibold">{t("Note from {name}", { name: who })}: </span>
            {snapshot.message}
          </p>
        )}
        <div
          ref={textRef}
          onMouseUp={captureSelection}
          onKeyUp={captureSelection}
          className="mt-6 whitespace-pre-wrap rounded-[18px] border border-line bg-background p-6 text-[17px] leading-[1.8] shadow-soft sm:p-10"
        >
          <Highlighted text={snapshot.body} quotes={snapshot.comments.map((c) => c.quote).filter((q): q is string => !!q)} />
        </div>
      </div>

      <aside className="space-y-5 lg:sticky lg:top-32 lg:self-start">
        {snapshot.kind === "referee" && <ReferenceGuide />}
        <form onSubmit={submit} className="rounded-[18px] border border-line bg-background p-5">
          <p className="font-serif text-lg font-bold">{t("Add a comment")}</p>
          <p className="mt-1 text-xs text-muted">{t("Select a passage in the text to comment on it, or leave a general comment.")}</p>
          {quote && (
            <div className="mt-3 flex items-start gap-2 border-l-2 border-plum/60 pl-3 text-sm italic text-foreground/80">
              <span className="flex-1">{locale === "bg" ? `„${quote}“` : `“${quote}”`}</span>
              <button type="button" onClick={() => setQuote("")} aria-label={t("Clear selection")} className="not-italic text-muted hover:text-magenta">
                ×
              </button>
            </div>
          )}
          <label className="mt-4 block">
            <span className={labelClass}>{t("Your comment")}</span>
            <textarea required rows={5} maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)} className={`${inputClass} resize-y`} />
          </label>
          <label className="mt-3 block">
            <span className={labelClass}>{t("Your name and role")}</span>
            <input
              required
              maxLength={80}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder={t("e.g. Ms Petrova, English teacher")}
              className={inputClass}
            />
          </label>
          {error && <p className="mt-3 rounded-[18px] bg-magenta/10 px-3 py-2 text-sm text-magenta">{error}</p>}
          <button
            type="submit"
            disabled={busy || !comment.trim() || !author.trim()}
            className="mt-4 w-full rounded-[18px] bg-primary px-4 py-2.5 font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
          >
            {busy ? t("Sending…") : t("Post comment")}
          </button>
          <p className="mt-3 text-xs text-muted">{t("Only the student sees your comments and name.")}</p>
        </form>

        {snapshot.comments.length > 0 && (
          <div>
            <p className="font-serif text-lg font-bold">{t("Comments ({n})", { n: snapshot.comments.length })}</p>
            <ul className="mt-3 space-y-3">
              {snapshot.comments.map((c) => (
                <li key={c.id} className="rise-in rounded-[18px] border border-line bg-background p-4 text-sm">
                  {c.quote && <p className="border-l-2 border-plum/60 pl-3 italic text-foreground/80">{locale === "bg" ? `„${c.quote}“` : `“${c.quote}”`}</p>}
                  <p className="mt-2 whitespace-pre-wrap leading-[1.55]">{c.comment}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                    <Icon name="user" className="h-3.5 w-3.5" /> {c.author} · {formatDate(c.created_at.slice(0, 10), locale)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

/** Marks every commented passage in the text. */
export function Highlighted({ text, quotes }: { text: string; quotes: string[] }) {
  const ranges = quotes
    .map((q) => locateQuote(text, q))
    .filter((r): r is [number, number] => r !== null)
    .sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  const parts: ReactNode[] = [];
  let at = 0;
  for (const [start, end] of merged) {
    parts.push(text.slice(at, start));
    parts.push(
      <mark key={start} className="rounded-[3px] bg-amber/35 px-0.5 text-inherit">
        {text.slice(start, end)}
      </mark>,
    );
    at = end;
  }
  parts.push(text.slice(at));
  return <>{parts}</>;
}
