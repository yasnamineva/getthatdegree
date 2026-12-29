"use client";

// One student, opened from the caseload: plan summary, the risk reasons,
// private staff notes and an AI meeting brief.

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { useLocale, useT } from "@/i18n/client";
import { riskLabels } from "@/lib/caseload";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { completeState } from "@/lib/digest";
import { formatDate } from "@/lib/format";
import { strength } from "@/lib/readiness";
import { statusLabel } from "@/lib/application-status";
import { riskStyles, type CaseloadStudent, type DashboardActions } from "./dashboard";

export type Note = { id: string; body: string; created_at: string; mine: boolean };
export type Brief = { summary: string; risks: string[]; questions: string[]; nextSteps: string[] };

const axisLabels: Record<string, string> = {
  academics: "Grades",
  language: "Language",
  tests: "Tests",
  activities: "Activities",
  letters: "Letters",
  documents: "Documents",
};

export function StudentPanel({
  student,
  actions,
  onClose,
}: {
  student: CaseloadStudent;
  schoolId: string;
  actions: DashboardActions;
  onClose: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const state = completeState(student.state);
  const axes = strength(state);
  const row = student.row;
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [draft, setDraft] = useState("");
  const [klass, setKlass] = useState(student.classLabel ?? "");
  const [classFailed, setClassFailed] = useState(false);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [briefState, setBriefState] = useState<"idle" | "loading" | "not_configured" | "rate_limited" | "error">("idle");

  useEffect(() => {
    actions.loadNotes(student.id).then(setNotes);
  }, [actions, student.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function addNote() {
    const body = draft.trim();
    if (!body) return;
    const note = await actions.addNote(student.id, body);
    if (note) {
      setNotes((n) => [note, ...(n ?? [])]);
      setDraft("");
    }
  }

  async function makeBrief() {
    setBriefState("loading");
    try {
      setBrief(await actions.brief(student.id));
      setBriefState("idle");
    } catch (error) {
      const reason = error instanceof Error ? error.message : "";
      setBriefState(reason === "not_configured" || reason === "rate_limited" ? reason : "error");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={student.name}>
      <button type="button" aria-label={t("Close")} onClick={onClose} className="absolute inset-0 bg-navy/40 backdrop-blur-[2px]" />
      <aside className="drawer-in relative flex h-full w-full max-w-[600px] flex-col overflow-y-auto bg-sand shadow-[-12px_0_40px_rgba(43,45,74,0.25)]">
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-navy px-6 py-5 text-white">
          <div>
            <h2 className="font-serif text-2xl font-bold">{student.name}</h2>
            <p className="mt-0.5 text-sm text-white/70">
              {[student.classLabel, row.grade ? t("Grade {n}", { n: row.grade }) : null, state.details.averageGrade ? t("Average {n}", { n: state.details.averageGrade.toFixed(2) }) : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label={t("Close")} className="rounded-[6px] p-1.5 text-white/80 hover:bg-white/10 hover:text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="space-y-5 p-6">
          <section className="rounded-[18px] border border-line bg-background p-5">
            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${riskStyles[row.risk]}`}>{t(riskLabels[row.risk])}</span>
            {row.reasons.length > 0 ? (
              <ul className="mt-3 space-y-1 text-sm">
                {row.reasons.map((r) => (
                  <li key={r.key} className="flex gap-2">
                    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-magenta" /> {t(r.key, r.vars)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">{t("Nothing urgent. Deadlines and tasks are on track.")}</p>
            )}
            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3">
              {axes.map((a) => (
                <div key={a.axis} className="text-xs">
                  <div className="flex justify-between">
                    <span>{t(axisLabels[a.axis])}</span>
                    <span className="tabular-nums text-muted">{a.known ? `${Math.round(a.score * 100)}%` : t("not known yet")}</span>
                  </div>
                  <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-black/10">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${a.score * 100}%` }} />
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[18px] bg-navy p-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 font-serif text-lg font-bold">
                <Icon name="sparkle" className="h-5 w-5 text-cyan" /> {t("Meeting brief")}
              </p>
              <button
                type="button"
                onClick={makeBrief}
                disabled={briefState === "loading"}
                className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-navy transition-colors hover:bg-cyan disabled:opacity-60"
              >
                {briefState === "loading" ? t("Preparing…") : brief ? t("Refresh") : t("Prepare a brief")}
              </button>
            </div>
            {!brief && briefState === "idle" && (
              <p className="mt-2 text-sm text-white/75">{t("An AI summary of where the student is, what's at risk and what to ask. It sees their plan and your notes, not their name or drafts' text.")}</p>
            )}
            {briefState === "not_configured" && <p className="mt-3 text-sm text-white/80">{t("AI briefs aren't switched on yet on this server.")}</p>}
            {briefState === "rate_limited" && <p className="mt-3 text-sm text-white/80">{t("Too many requests, try again in a few minutes.")}</p>}
            {briefState === "error" && <p className="mt-3 text-sm text-white/80">{t("Something went wrong. Please try again.")}</p>}
            {brief && (
              <div className="rise-in mt-4 space-y-4 text-sm leading-[1.55]">
                <p>{brief.summary}</p>
                <BriefList title={t("Risks")} items={brief.risks} />
                <BriefList title={t("Questions to ask")} items={brief.questions} />
                <BriefList title={t("Next steps to agree")} items={brief.nextSteps} />
                <p className="text-xs text-white/80">{t("AI-generated from the student's plan. Check before you rely on it.")}</p>
              </div>
            )}
          </section>

          <section className="rounded-[18px] border border-line bg-background p-5">
            <p className="font-serif text-lg font-bold">{t("Applications")}</p>
            {state.applications.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                {state.shortlist.length ? t("No applications yet; {n} programmes shortlisted.", { n: state.shortlist.length }) : t("No applications or shortlist yet.")}
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-line text-sm">
                {state.applications.map((a) => {
                  const p = getProgramme(a.programmeId);
                  if (!p) return null;
                  return (
                    <li key={a.programmeId} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <span>
                        <span className="font-semibold">{uniName(getUniversity(p.universityId).name, t)}</span> · {programmeName(p, t)}
                      </span>
                      <span className="rounded-full bg-primary/[0.08] px-2.5 py-0.5 text-xs font-semibold text-primary">{t(statusLabel(a))}</span>
                    </li>
                  );
                })}
              </ul>
            )}
            {row.deadlines.length > 0 && (
              <>
                <p className="mt-4 text-sm font-semibold">{t("Next deadlines")}</p>
                <ul className="mt-1.5 space-y-1 text-sm">
                  {row.deadlines.slice(0, 5).map((d, i) => (
                    <li key={i} className={d.days <= 14 ? "text-magenta" : "text-foreground/80"}>
                      {formatDate(d.date, locale)} · {uniName(d.university, t)}: {t(d.label)}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section className="rounded-[18px] border border-line bg-background p-5">
            <p className="font-serif text-lg font-bold">{t("Notes")}</p>
            <p className="text-xs text-muted">{t("Visible to staff at your school only.")}</p>
            <textarea
              rows={3}
              maxLength={4000}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t("e.g. Met on 12 Nov: wants Delft, worried about cost. Check scholarships.")}
              className="mt-3 w-full resize-y rounded-[12px] border border-control p-3 text-sm focus:border-primary focus:outline-none"
            />
            <button type="button" onClick={addNote} disabled={!draft.trim()} className="mt-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40">
              {t("Add note")}
            </button>
            {notes === null ? (
              <div className="mt-4 h-10 animate-pulse rounded-[18px] bg-sand" />
            ) : (
              notes.length > 0 && (
                <ul className="mt-4 space-y-3">
                  {notes.map((n) => (
                    <li key={n.id} className="rounded-[18px] bg-sand/70 p-3 text-sm">
                      <p className="whitespace-pre-wrap leading-[1.55]">{n.body}</p>
                      <p className="mt-1.5 flex justify-between text-xs text-muted">
                        {formatDate(n.created_at.slice(0, 10), locale)}
                        {n.mine && (
                          <button
                            type="button"
                            onClick={async () => {
                              await actions.deleteNote(n.id);
                              setNotes((list) => (list ?? []).filter((x) => x.id !== n.id));
                            }}
                            className="font-semibold hover:text-magenta"
                          >
                            {t("Delete")}
                          </button>
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              )
            )}
          </section>

          <section className="flex flex-wrap items-end justify-between gap-4 rounded-[18px] border border-control p-5 text-sm">
            <label className="block">
              <span className="mb-1.5 block font-semibold">{t("Class")}</span>
              <span className="flex gap-2">
                <input value={klass} maxLength={20} onChange={(e) => setKlass(e.target.value)} placeholder="12б" className="h-9 w-24 rounded-[6px] border border-control px-2 focus:border-primary focus:outline-none" />
                <button type="button" onClick={async () => setClassFailed(!(await actions.setClass([student.id], klass.trim())))} className="font-semibold text-primary hover:underline">
                  {t("Save")}
                </button>
              </span>
              {classFailed && <span role="alert" className="mt-1.5 block text-magenta">{t("Couldn't save the class. Please try again.")}</span>}
            </label>
            <button
              type="button"
              onClick={async () => {
                if (confirm(t("Remove {name} from your school? They can join again with the code.", { name: student.name }))) {
                  await actions.removeStudent(student.id);
                  onClose();
                }
              }}
              className="font-semibold text-muted hover:text-magenta"
            >
              {t("Remove from school")}
            </button>
          </section>
        </div>
      </aside>
    </div>
  );
}

function BriefList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="font-semibold text-cyan">{title}</p>
      <ul className="mt-1 space-y-1 text-white/90">
        {items.map((x) => (
          <li key={x}>· {x}</li>
        ))}
      </ul>
    </div>
  );
}
