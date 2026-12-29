"use client";

// Site-wide assistant (ROADMAP §14, after BridgeU Bree / Studyportals Sophia).
// A floating button on every page opens a chat panel that knows the current
// page, answers from GetThatDegree's data with sources, and offers buttons the
// student confirms. Server side: src/app/api/assistant.

import { programmeName } from "@/lib/programme-name";
import { usePathname } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "@/components/link";
import { Icon } from "@/components/icons";
import { useLocale, useT } from "@/i18n/client";
import { parseAnswer } from "@/lib/agents/answer";
import type { QaNote } from "@/lib/agents/qa";
import { QaNotes } from "@/lib/agents/qa-notes";
import type { ProposedAction, Source } from "@/lib/assistant-tools";
import { getProgramme } from "@/lib/catalog";
import { getCareer } from "@/lib/careers";
import { getCountryById } from "@/lib/countries";
import { formatDate } from "@/lib/format";
import { profileSummary } from "@/lib/profile-summary";
import { canStartApplication, studentActions, useHydrated, useStudent, type StudentState } from "@/lib/student-store";
import { useToday } from "@/lib/use-today";

type Message = { role: "user" | "assistant"; content: string; sources?: Source[]; actions?: ProposedAction[]; notes?: QaNote[] };
type Problem = "not_configured" | "busy" | "error" | "refusal" | null;

const STORAGE_KEY = "uniplatform:assistant";
/** Recent messages sent with each question; the server accepts at most 30. */
const MAX_HISTORY = 20;
/** Pages with their own AI chat, and staff or reviewer pages the student assistant isn't for. */
const HIDDEN_ON = [/^\/careers\/coach/, /^\/login/, /^\/signup/, /^\/counsellor/, /^\/review/];

function loadMessages(): Message[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

/** Recent history starting with a question, plus the values our check couldn't confirm in earlier replies. */
function toRequest(history: Message[]) {
  const recent = history.slice(-MAX_HISTORY);
  return recent
    .slice(recent.findIndex((m) => m.role === "user"))
    .map(({ role, content, notes }) => ({ role, content, ...(notes?.length && { unconfirmed: notes.flatMap((n) => n.values) }) }));
}

/** Starter questions that fit the page the student is on. */
function startersFor(page: string): string[] {
  if (page.startsWith("/programmes/"))
    return ["What do I need to apply to this programme?", "How much would a year here cost me in total?", "Are there scholarships I could use for this?"];
  if (page.startsWith("/countries/"))
    return ["Is this country a good fit on a tight budget?", "How do applications work here?", "Which programmes do you have in this country?"];
  if (page.startsWith("/careers/"))
    return ["What should I study for this career?", "How is AI changing this job?", "Which programmes lead to this career?"];
  if (page.startsWith("/scholarships") || page.startsWith("/money"))
    return ["Which scholarships could I get?", "How can I study abroad on €500 a month?", "Which countries have free tuition for EU students?"];
  if (page.startsWith("/dashboard") || page.startsWith("/applications"))
    return ["What should I focus on this week?", "Which of my deadlines is closest?", "Is my shortlist balanced?"];
  return [
    "Find English-taught computer science under €3,000 a year",
    "How do I apply to universities in the Netherlands?",
    "Which scholarships could I get?",
  ];
}

export function Assistant() {
  const pathname = usePathname() ?? "/";
  const page = pathname.replace(/^\/(bg|en)(?=\/|$)/, "") || "/";
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!hydrated || HIDDEN_ON.some((re) => re.test(page))) return null;
  return (
    <>
      <Launcher open={open} onClick={() => setOpen((o) => !o)} />
      {open && <Panel page={page} onClose={() => setOpen(false)} />}
    </>
  );
}

function Launcher({ open, onClick }: { open: boolean; onClick: () => void }) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-controls="assistant-panel"
      className={`group print:hidden fixed bottom-5 right-5 z-40 flex h-14 min-w-14 items-center justify-center rounded-full border-2 border-white bg-navy px-4 font-semibold text-white shadow-[0_6px_24px_rgba(43,45,74,0.35)] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-primary ${
        open ? "max-sm:hidden" : ""
      }`}
    >
      <Icon name="sparkle" className="h-5 w-5 text-cyan" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap transition-[max-width,padding] duration-300 group-hover:max-w-[240px] group-hover:pl-2 group-focus-visible:max-w-[240px] group-focus-visible:pl-2 sm:inline">{open ? t("Close assistant") : t("Ask GetThatDegree")}</span>
      <span className="sr-only sm:hidden">{t("Ask GetThatDegree")}</span>
    </button>
  );
}

function Panel({ page, onClose }: { page: string; onClose: () => void }) {
  const t = useT();
  const state = useStudent();
  const today = useToday();
  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const profile = useMemo(() => profileSummary(state, { withPlans: true }), [state]);

  useEffect(() => inputRef.current?.focus(), []);
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // The chat just won't survive a refresh.
    }
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const history: Message[] = [...messages, { role: "user", content }];
    let reply: Message = { role: "assistant", content: "", sources: [], actions: [] };
    setMessages([...history, reply]);
    setInput("");
    setBusy(true);
    setProblem(null);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: toRequest(history),
          page,
          title: document.title.replace(/ · GetThatDegree$/, ""),
          profile,
          today,
        }),
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error ?? "error");
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let failure: Problem = null;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line);
          if (event.type === "text") reply = { ...reply, content: reply.content + event.text };
          else if (event.type === "sources") reply = { ...reply, sources: [...(reply.sources ?? []), ...event.sources] };
          else if (event.type === "action") reply = { ...reply, actions: [...(reply.actions ?? []), event.action] };
          else if (event.type === "qa") reply = { ...reply, notes: event.notes };
          else if (event.type === "error") failure = event.code;
        }
        setMessages([...history, reply]);
      }
      if (failure) setProblem(failure);
      const clean = reply.content.trim();
      setMessages(clean ? [...history, { ...reply, content: clean }] : history.slice(0, -1));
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
    not_configured: t("The assistant isn't switched on yet on this server. Everything else on the site works without it."),
    busy: t("The assistant is busy right now. Please try again in a few minutes."),
    error: t("Something went wrong. Please try again."),
    refusal: t("The assistant couldn't answer that. Try asking in a different way, or talk to a teacher or counsellor."),
  };

  return (
    <section
      id="assistant-panel"
      role="dialog"
      aria-label={t("GetThatDegree assistant")}
      className="assistant-in print:hidden fixed inset-x-3 bottom-3 top-16 z-50 flex flex-col overflow-hidden rounded-[26px] border border-line bg-background shadow-[0_18px_60px_rgba(43,45,74,0.28)] sm:inset-x-auto sm:bottom-24 sm:right-5 sm:top-auto sm:h-[min(640px,calc(100vh-130px))] sm:w-[420px]"
    >
      <header className="flex items-start justify-between gap-3 bg-navy px-5 py-4 text-white">
        <div>
          <p className="flex items-center gap-2 font-serif text-xl font-bold">
            <Icon name="sparkle" className="h-5 w-5 text-cyan" />
            {t("Ask GetThatDegree")}
          </p>
          <p className="mt-0.5 text-xs text-white/70">{t("An AI that answers from our data. It can be wrong, so check official pages.")}</p>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button type="button" onClick={() => setMessages([])} className="whitespace-nowrap rounded-[6px] px-2 py-1 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white">
              {t("New chat")}
            </button>
          )}
          <button type="button" onClick={onClose} aria-label={t("Close assistant")} className="rounded-[6px] p-1.5 text-white/80 hover:bg-white/10 hover:text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5" aria-live="polite">
        {messages.length === 0 ? (
          <div className="px-1">
            <p className="font-serif text-2xl font-bold leading-tight">{t("How can I help?")}</p>
            <p className="mt-2 text-sm text-muted">
              {t("I can find programmes and scholarships, explain requirements and costs, and add things to your plan when you say so.")}
            </p>
            <div className="mt-5 flex flex-col items-start gap-2">
              {startersFor(page).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(t(s))}
                  className="rounded-full border border-control px-3.5 py-2 text-left text-sm transition-colors hover:border-primary hover:text-primary"
                >
                  {t(s)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <p className="max-w-[85%] whitespace-pre-wrap rounded-full bg-primary px-3.5 py-2.5 text-[15px] leading-[1.55] text-white">{m.content}</p>
              </div>
            ) : (
              <div key={i} className="max-w-[92%]">
                <div className="rounded-full bg-sand px-3.5 py-2.5 text-[15px] leading-[1.6]">{m.content ? <Answer text={m.content} /> : <TypingDots />}</div>
                {m.notes && <QaNotes notes={m.notes} />}
                {m.actions && m.actions.length > 0 && (
                  <div className="mt-2 flex flex-col gap-2">
                    {m.actions.map((a, k) =>
                      a.kind === "report" ? (
                        <ReportAction key={k} action={a} />
                      ) : (
                        <ActionButton key={k} action={a} state={state} />
                      ),
                    )}
                  </div>
                )}
                {m.sources && m.sources.length > 0 && <Sources sources={m.sources} />}
              </div>
            ),
          )
        )}
        <div ref={endRef} />
      </div>

      {problem && (
        <p role="alert" className="mx-4 mb-2 rounded-full bg-magenta/10 px-3.5 py-2.5 text-sm text-magenta">
          {problems[problem]}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-line bg-sand/60 p-3"
      >
        <label className="sr-only" htmlFor="assistant-input">
          {t("Your message")}
        </label>
        <textarea
          id="assistant-input"
          ref={inputRef}
          rows={1}
          maxLength={2000}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder={t("Ask anything…")}
          className="max-h-32 min-h-[44px] flex-1 resize-none rounded-full border border-control bg-background px-3.5 py-2.5 text-[15px] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="h-11 shrink-0 rounded-full bg-primary px-4 font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
        >
          {t("Send")}
        </button>
      </form>
      <p className="bg-sand/60 px-4 pb-2 text-[11px] text-muted">{t("Feeling low or unsafe? Call 116 111 (free, 24/7) or 112.")}</p>
    </section>
  );
}

type ReportProposal = Extract<ProposedAction, { kind: "report" }>;

const reportFieldLabels: Record<ReportProposal["field"], string> = {
  requirements: "An entry requirement",
  fees: "A fee",
  dates: "A date or deadline",
  language: "The teaching language",
  link: "A link that doesn't work",
  other: "Something else",
};

/** A drafted report the student can edit. Nothing leaves the browser until they press send; success needs a 201. */
function ReportAction({ action }: { action: ReportProposal }) {
  const t = useT();
  const id = useId();
  const [message, setMessage] = useState(action.message);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const tooShort = message.trim().length < 5;

  async function send() {
    if (status === "sending" || tooShort) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/v1/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programmeId: action.id, field: action.field, message: message.trim() }),
      });
      setStatus(res.status === 201 ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="rounded-full border border-line bg-background px-3.5 py-2.5">
      <p className="text-xs text-muted">{action.label}</p>
      {status === "sent" ? (
        <p role="status" className="mt-1 flex items-start gap-1.5 text-sm font-semibold text-primary">
          <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" /> {t("Thank you, we've got your report")}
        </p>
      ) : (
        <>
          <label htmlFor={id} className="mt-1 block text-sm font-semibold">
            {t("Ask our team to check: {field}", { field: t(reportFieldLabels[action.field]) })}
          </label>
          <textarea
            id={id}
            rows={3}
            maxLength={1000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-describedby={`${id}-hint`}
            className="mt-1.5 w-full rounded-[12px] border border-control bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <p id={`${id}-hint`} className="text-xs text-muted">
            {t("Not sent yet. Leave out your name, contact details and grades.")}
          </p>
          {status === "failed" && (
            <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-plum">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" /> {t("Your report didn't reach us. Your text is still here, so you can try again.")}
            </p>
          )}
          <button
            type="button"
            onClick={send}
            disabled={status === "sending" || tooShort}
            className="mt-2 rounded-[6px] bg-primary px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40"
          >
            {status === "sending" ? t("Sending…") : t("Send report")}
          </button>
        </>
      )}
    </div>
  );
}

function ActionButton({ action, state }: { action: Exclude<ProposedAction, ReportProposal>; state: StudentState }) {
  const t = useT();
  const done =
    action.kind === "save_career"
      ? state.savedCareers.includes(action.id)
      : action.kind === "shortlist"
        ? state.shortlist.includes(action.id)
        : state.applications.some((a) => a.programmeId === action.id);
  const check = action.kind === "start_application" ? canStartApplication(state, action.id) : null;
  const blocked = !done && check && !check.ok ? check.reason : null;

  const labels = {
    shortlist: [t("Add to my shortlist"), t("On your shortlist")],
    start_application: [t("Start this application"), t("Application started")],
    save_career: [t("Save this career"), t("Career saved")],
  } as const;

  function run() {
    if (action.kind === "shortlist") studentActions.addToShortlist([action.id]);
    else if (action.kind === "save_career") studentActions.toggleSavedCareer(action.id);
  }

  return (
    <div className="rounded-full border border-line bg-background px-3.5 py-2.5">
      <p className="text-xs text-muted">{action.kind === "save_career" ? t(action.label) : action.label}</p>
      {done ? (
        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-primary">
          <Icon name="check" className="h-4 w-4" /> {labels[action.kind][1]}
        </p>
      ) : blocked ? (
        <p className="mt-1 text-sm">
          {t(blocked)}.{" "}
          <Link href="/packages" className="font-semibold text-primary underline underline-offset-2">
            {t("See packages")}
          </Link>
        </p>
      ) : action.kind === "start_application" ? (
        // Opens the draft checklist; the application starts only when the student confirms it there.
        <Link href={`/applications/${action.id}`} className="mt-1.5 inline-block rounded-[6px] bg-primary px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary-hover">
          {labels[action.kind][0]}
        </Link>
      ) : (
        <button type="button" onClick={run} className="mt-1.5 rounded-[6px] bg-primary px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary-hover">
          {labels[action.kind][0]}
        </button>
      )}
    </div>
  );
}

/** Pages behind the answer. Official pages come first, each with the date we read it. */
function Sources({ sources }: { sources: Source[] }) {
  const t = useT();
  const locale = useLocale();
  const official = sources.filter((s) => s.external && s.checkedAt);
  const rest = sources.filter((s) => !official.includes(s));
  return (
    <details className="group mt-2 text-xs" open={official.length > 0 && official.length <= 4}>
      <summary className="cursor-pointer list-none font-semibold text-muted hover:text-primary">
        <span className="inline-block transition-transform group-open:rotate-90">›</span> {t("Sources")} ({sources.length})
      </summary>
      {official.length > 0 && (
        <ul className="mt-1.5 space-y-1.5">
          {official.map((s) => (
            <li key={s.path} className="rounded-full border border-line px-2.5 py-1.5">
              <a href={s.path} target="_blank" rel="noreferrer" className="break-words font-semibold hover:text-primary hover:underline">
                {s.label} ↗
              </a>
              <span className="mt-0.5 flex items-center gap-1 text-muted">
                <Icon name="clock" className="h-3.5 w-3.5 shrink-0" /> {t("We read this page on {date}", { date: formatDate(s.checkedAt!, locale) })}
              </span>
            </li>
          ))}
        </ul>
      )}
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {rest.map((s) => (
          <li key={s.path}>
            {s.external ? (
              <a href={s.path} target="_blank" rel="noreferrer" className="inline-block rounded-full border border-line px-2.5 py-1 hover:border-primary hover:text-primary">
                {s.label} ↗
              </a>
            ) : (
              <Link href={s.path} className="inline-block rounded-full border border-line px-2.5 py-1 hover:border-primary hover:text-primary">
                {t(s.label)}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Headings and lists of the longer answers; a short reply is one plain paragraph. */
function Answer({ text }: { text: string }) {
  return (
    <div className="space-y-2">
      {parseAnswer(text).map((b, i) => {
        if (b.type === "heading")
          return (
            <h3 key={i} className="border-line pt-1 font-serif text-base font-bold leading-snug text-navy [&:not(:first-child)]:border-t [&:not(:first-child)]:pt-2.5">
              <Linked text={b.text} />
            </h3>
          );
        if (b.type === "text")
          return (
            <p key={i} className="whitespace-pre-wrap break-words">
              <Linked text={b.text} />
            </p>
          );
        const List = b.ordered ? "ol" : "ul";
        return (
          <List key={i} {...(b.ordered && { start: b.start })} className={`space-y-1 break-words pl-5 ${b.ordered ? "list-decimal" : "list-disc"}`}>
            {b.items.map((item, k) => (
              <li key={k}>
                <Linked text={item} />
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}

/** Turns [[programme:id]], [[career:id]] and [[country:id]] markers into links. */
function Linked({ text }: { text: string }) {
  const t = useT();
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(/\s?\[\[(programme|career|country):([a-z0-9-]+)\]\]/g)) {
    parts.push(text.slice(last, match.index));
    const [, kind, id] = match;
    const target =
      kind === "programme"
        ? (() => {
            const p = getProgramme(id);
            return p && { href: `/programmes/${id}`, name: programmeName(p, t) };
          })()
        : kind === "career"
          ? (() => {
              const c = getCareer(id);
              return c && { href: `/careers/${id}`, name: t(c.title) };
            })()
          : (() => {
              const c = getCountryById(id);
              return c && { href: `/countries/${id}`, name: t(c.name) };
            })();
    if (target)
      parts.push(
        <Link
          key={match.index}
          href={target.href}
          aria-label={t("Open {name}", { name: target.name })}
          title={target.name}
          className="ml-1 inline-flex translate-y-[1px] items-center rounded-full bg-primary/10 px-1.5 text-[12px] font-semibold text-primary hover:bg-primary hover:text-white"
        >
          ↗
        </Link>,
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
