"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "@/components/link";
import { Icon } from "@/components/icons";
import { useT } from "@/i18n/client";
import type { QaNote } from "@/lib/agents/qa";
import { QaNotes } from "@/lib/agents/qa-notes";
import { getCareer } from "@/lib/careers";
import { profileSummary } from "@/lib/profile-summary";
import { useHydrated, useStudent } from "@/lib/student-store";

type Message = { role: "user" | "assistant"; content: string; notes?: QaNote[] };
type Problem = "not_configured" | "busy" | "error" | "refusal" | null;

const STORAGE_KEY = "uniplatform:coach";
const markers = /\n*\[\[(refusal|not_configured|busy|error)\]\]\s*$/;

/** Findings of the automatic check, sent after the reply. */
const qaMarker = /\n*\[\[qa:([^\]\s]+)\]\]/;
/** Hides markers, including one that has only partly arrived. */
const visible = (reply: string) => reply.replace(markers, "").replace(qaMarker, "").replace(/\n*\[\[qa:[^\]]*$/, "");

function notesFrom(reply: string): QaNote[] {
  try {
    return JSON.parse(decodeURIComponent(reply.match(qaMarker)?.[1] ?? "%5B%5D"));
  } catch {
    return [];
  }
}

/** Recent messages sent with each question; the server accepts at most 40. */
function toRequest(history: Message[]) {
  const recent = history.slice(-30);
  return recent
    .slice(recent.findIndex((m) => m.role === "user"))
    .map(({ role, content, notes }) => ({ role, content, ...(notes?.length && { unconfirmed: notes.flatMap((n) => n.values) }) }));
}

const starters = [
  "I have no idea what I want to study. Where do I start?",
  "Which of my matches are safest as AI spreads?",
  "Compare software developer and data scientist for me",
  "What can I do this year to test whether a career suits me?",
];

function loadMessages(): Message[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function Coach() {
  const hydrated = useHydrated();
  if (!hydrated) return <div className="mx-auto h-[560px] max-w-3xl animate-pulse rounded-[18px] bg-white/60" />;
  return <Chat />;
}

function Chat() {
  const t = useT();
  const state = useStudent();
  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const profile = useMemo(() => profileSummary(state), [state]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Chat just won't survive a refresh.
    }
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const history: Message[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    setProblem(null);

    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: toRequest(history), profile }),
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error ?? "error");
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: visible(reply) }]);
      }
      const marker = reply.match(markers)?.[1] as Problem | undefined;
      const clean = visible(reply).trim();
      if (marker) setProblem(marker);
      // Drop the empty assistant turn so the next request still ends with a user message.
      setMessages(clean ? [...history, { role: "assistant", content: clean, notes: notesFrom(reply) }] : history.slice(0, -1));
      if (!clean) setInput(content);
    } catch (error) {
      const code = error instanceof Error ? error.message : "error";
      setProblem(code === "not_configured" || code === "busy" ? code : "error");
      setMessages(history.slice(0, -1));
      setInput(content);
    } finally {
      setBusy(false);
    }
  }

  const problems: Record<Exclude<Problem, null>, string> = {
    not_configured: t("The career coach isn't switched on yet on this server. The rest of the careers tools work without it."),
    busy: t("The coach is busy right now. Please try again in a few minutes."),
    error: t("Something went wrong. Please try again."),
    refusal: t("The coach couldn't answer that. Try asking in a different way, or talk to a teacher or counsellor."),
  };

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-5 flex gap-3 rounded-[18px] bg-primary/[0.07] px-5 py-4 text-sm leading-[1.55]">
        <Icon name="sparkle" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <span>
          {t("You're talking to an AI, not a person. It can be wrong, so check important facts and talk your choices through with people you trust.")}{" "}
          {profile ? t("It can see your quiz results and saved careers, but not your name or contact details.") : null}
        </span>
      </p>

      <div className="rounded-[18px] border border-line bg-background shadow-soft">
        <div className="max-h-[60vh] min-h-[320px] space-y-5 overflow-y-auto p-5 sm:p-8" aria-live="polite">
          {messages.length === 0 ? (
            <div>
              <p className="font-serif text-2xl font-bold">{t("Hi! What would you like to figure out?")}</p>
              <p className="mt-2 text-muted">{t("Ask anything about careers, what to study, or how AI is changing work. Here are some ideas:")}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {starters.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(t(s))}
                    className="rounded-full border border-control px-4 py-2 text-left text-sm transition-colors hover:border-primary hover:text-primary"
                  >
                    {t(s)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex gap-3"}>
                {m.role === "assistant" && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-white">
                    <Icon name="sparkle" className="h-4 w-4" />
                  </span>
                )}
                <div className="max-w-[85%]">
                  <div
                    className={`whitespace-pre-wrap rounded-[18px] px-4 py-3 text-[15px] leading-[1.65] ${
                      m.role === "user" ? "bg-primary text-white" : "bg-sand"
                    }`}
                  >
                    {m.role === "assistant" ? m.content ? <Linked text={m.content} /> : <TypingDots /> : m.content}
                  </div>
                  {m.notes && <QaNotes notes={m.notes} />}
                </div>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>

        {problem && (
          <p role="alert" className="mx-5 mb-3 rounded-[18px] bg-magenta/10 px-4 py-3 text-sm text-magenta sm:mx-8">
            {problems[problem]}
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-3 rounded-b-[8px] border-t border-line bg-sand/60 p-4 sm:px-8"
        >
          <label className="sr-only" htmlFor="coach-input">
            {t("Your message")}
          </label>
          <textarea
            id="coach-input"
            rows={2}
            maxLength={2000}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder={t("Type your question…")}
            className="min-h-[48px] flex-1 resize-none rounded-[18px] border border-control bg-background px-4 py-3 text-[15px] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="h-12 shrink-0 rounded-[18px] bg-primary px-5 font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
          >
            {t("Send")}
          </button>
        </form>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <span>{t("Feeling low or unsafe? Talk to someone now: National Child Helpline 116 111 (free, 24/7) or 112.")}</span>
        {messages.length > 0 && (
          <button type="button" onClick={() => setMessages([])} className="font-semibold hover:text-primary">
            {t("Start a new conversation")}
          </button>
        )}
      </div>
    </div>
  );
}

/** Turns [[career-id]] references from the coach into links. */
function Linked({ text }: { text: string }) {
  const t = useT();
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(/\[\[([a-z0-9-]+)\]\]/g)) {
    parts.push(text.slice(last, match.index));
    const career = getCareer(match[1]);
    parts.push(
      career ? (
        <Link key={match.index} href={`/careers/${career.id}`} className="font-semibold text-primary underline underline-offset-2">
          {t(career.title)}
        </Link>
      ) : (
        match[1]
      ),
    );
    last = (match.index ?? 0) + match[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

function TypingDots() {
  return (
    <span className="inline-flex gap-1 py-1" aria-label="…">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-muted/60" style={{ animationDelay: `${i * 150}ms` }} />
      ))}
    </span>
  );
}
