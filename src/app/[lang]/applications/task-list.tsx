"use client";

import { useId, useState } from "react";
import Link from "@/components/link";
import { Icon, type IconName } from "@/components/icons";
import { getProgramme } from "@/lib/catalog";
import { daysBetween, formatDate } from "@/lib/format";
import { studentActions, type TaskStatus } from "@/lib/student-store";
import { alreadyExplained } from "@/lib/glossary";
import { fill, necessityLabels, responsibleLabels, taskStatusLabels, taskTitle, waitingFor, type Necessity, type Task } from "@/lib/tasks";
import { useLocale, useT } from "@/i18n/client";
import { WithTerms } from "@/components/terms";
import type { T } from "@/i18n/translate";

const statusIcons: Record<TaskStatus, { icon: IconName | null; className: string }> = {
  not_started: { icon: null, className: "border-control text-transparent" },
  in_progress: { icon: "clock", className: "border-primary bg-primary/10 text-primary" },
  blocked: { icon: "alert", className: "border-magenta bg-magenta/10 text-magenta" },
  completed: { icon: "check", className: "border-[#1b6cb0] bg-[#1b6cb0] text-white" },
  not_applicable: { icon: null, className: "border-dashed border-control" },
};

const necessityStyles: Record<Necessity, string> = {
  required: "bg-primary text-white",
  conditional: "bg-amber/20 text-[#7a5616]",
  optional: "bg-sand text-foreground",
  guidance: "border border-dashed border-control text-foreground/80",
};

function relativeDay(due: string, today: string, t: T) {
  const days = daysBetween(today, due);
  if (days === 0) return t("today");
  if (days > 0) return days === 1 ? t("in 1 day") : t("in {n} days", { n: days });
  return days === -1 ? t("1 day ago") : t("{n} days ago", { n: -days });
}

/** Due date, always saying whether it is the source's date or our suggestion. */
export function DueLabel({ task, today }: { task: Task; today: string | null }) {
  const t = useT();
  const locale = useLocale();
  if (!task.due) return <span className="text-muted">{task.necessity === "guidance" || task.kind === "saved" ? t("No date") : t("Date to confirm")}</span>;
  const late = today !== null && !task.done && task.due < today;
  return (
    <span className={late ? "text-magenta" : ""}>
      <span className="font-semibold">
        {task.dueKind === "official" ? (late ? t("Official deadline passed") : t("Official deadline")) : late ? t("Suggested date passed") : t("Suggested date")}
      </span>
      : {formatDate(task.due, locale)}
      {today && !task.done && !task.superseded && ` · ${relativeDay(task.due, today, t)}`}
    </span>
  );
}

function Badge({ necessity }: { necessity: Necessity }) {
  const t = useT();
  return <span className={`inline-block rounded-[6px] px-2 py-0.5 text-xs font-semibold ${necessityStyles[necessity]}`}>{t(necessityLabels[necessity])}</span>;
}

/** The parts of a checklist item that don't depend on the student: also used in the draft before starting. */
export function TaskFacts({ task, today, explained }: { task: Task; today: string | null; explained?: string[] }) {
  const t = useT();
  const locale = useLocale();
  return (
    <>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <Badge necessity={task.necessity} />
        <span className="text-muted">
          {t("Who")}: <span className="font-semibold text-foreground">{t(responsibleLabels[task.responsible])}</span>
        </span>
        <DueLabel task={task} today={today} />
      </p>
      {task.detail && task.detail !== task.title && (
        <p className="mt-1.5 text-sm leading-[1.55] text-foreground/85">
          <WithTerms text={t(task.detail)} skip={explained} />
        </p>
      )}
      {task.later && (
        <p className="mt-1.5 text-sm">
          {t("You get it only in June. Until then, apply with your grades so far and ask the university by when it wants the diploma.")}
        </p>
      )}
      {task.necessity === "conditional" && (
        <p className="mt-1.5 text-sm">
          <span className="font-semibold">{t("Only in some cases")}:</span> {task.condition ? fill(t, task.condition, task.conditionVars) : t("The source doesn't say when it applies. Ask the university.")}
        </p>
      )}
      <details className="group mt-1.5 text-sm">
        <summary className="inline-block cursor-pointer font-semibold text-primary">{t("Why and where from")}</summary>
        <div className="mt-2 space-y-2 border-l-2 border-line pl-4 leading-[1.6]">
          <p>
            <span className="font-semibold">{t("Why")}:</span> {fill(t, task.why, task.whyVars)}
          </p>
          {task.format && (
            <p>
              <span className="font-semibold">{t("Format")}:</span> {task.format}
            </p>
          )}
          {task.dueKind === "suggested" && <p className="text-muted">{t("The suggested date is a safety buffer we recommend. It isn't a rule of the university.")}</p>}
          {task.source ? (
            <p>
              <a href={task.source.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">
                {t("Official page")} ↗
              </a>
              {task.source.checkedAt && <span className="text-muted"> · {t("checked {date}", { date: formatDate(task.source.checkedAt, locale) })}</span>}
            </p>
          ) : null}
        </div>
      </details>
    </>
  );
}

/** Checklist with status and notes per task; `showProgramme` adds a link to each task's application. */
export function TaskList({
  tasks,
  all = tasks,
  today,
  showProgramme = false,
  onSubmitTask,
}: {
  tasks: Task[];
  /** The whole checklist, to name unfinished dependencies. */
  all?: Task[];
  today: string | null;
  showProgramme?: boolean;
  /** Opens the submission confirmation; without it the submit task links to its application. */
  onSubmitTask?: () => void;
}) {
  const t = useT();
  const explained = alreadyExplained(tasks.map((x) => (x.detail && x.detail !== x.title ? t(x.detail) : "")), useLocale());
  return (
    <ul className="divide-y divide-line">
      {tasks.map((task, i) => (
        <TaskRow explained={explained[i]} key={`${task.programmeId}:${task.id}`} task={task} all={all} today={today} showProgramme={showProgramme} onSubmitTask={onSubmitTask} />
      ))}
    </ul>
  );
}

const selectable: TaskStatus[] = ["not_started", "in_progress", "blocked", "completed", "not_applicable"];

function TaskRow({ explained, task, all, today, showProgramme, onSubmitTask }: { explained: string[]; task: Task; all: Task[]; today: string | null; showProgramme: boolean; onSubmitTask?: () => void }) {
  const t = useT();
  const locale = useLocale();
  const id = useId();
  const [askReason, setAskReason] = useState(false);
  const [reason, setReason] = useState(task.reason ?? "");
  const [note, setNote] = useState(task.note ?? "");
  const [noteOpen, setNoteOpen] = useState(false);
  const title = taskTitle(task, t);
  const waiting = task.done ? [] : waitingFor(task, all);
  const icon = statusIcons[task.status];
  const save = (status: TaskStatus, patch: { note?: string; reason?: string } = {}) =>
    studentActions.setTask(task.programmeId, task.id, {
      status,
      note: ("note" in patch ? patch.note : task.note)?.trim() || undefined,
      reason: status === "not_applicable" ? (patch.reason ?? task.reason) : undefined,
    });

  return (
    <li className="py-5">
      <div className="flex gap-3">
        <span aria-hidden className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${icon.className}`}>
          {icon.icon && <Icon name={icon.icon} className="h-3.5 w-3.5" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div className="min-w-0 flex-1 basis-60">
              <p className={`font-semibold leading-snug ${task.done ? "text-muted" : ""}`}>{title}</p>
              {showProgramme && (
                <Link href={`/applications/${task.programmeId}`} className="text-sm text-muted underline-offset-2 hover:text-primary hover:underline">
                  {getProgramme(task.programmeId)?.name}
                </Link>
              )}
            </div>
            {task.kind === "submit" ? (
              task.done ? (
                <span className="text-sm font-semibold text-[#1b6cb0]">{t("You confirmed it")}</span>
              ) : onSubmitTask ? (
                <button type="button" onClick={onSubmitTask} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">
                  {t("I've submitted it")}
                </button>
              ) : (
                <Link href={`/applications/${task.programmeId}`} className="text-sm font-semibold text-primary underline underline-offset-2">
                  {t("Open")}
                </Link>
              )
            ) : (
              <div>
                <label htmlFor={`${id}-status`} className="sr-only">
                  {t("Status of: {task}", { task: title })}
                </label>
                <select
                  id={`${id}-status`}
                  value={askReason ? "not_applicable" : task.status}
                  onChange={(e) => {
                    const next = e.target.value as TaskStatus;
                    setAskReason(next === "not_applicable");
                    if (next !== "not_applicable") save(next);
                  }}
                  className="select h-10 rounded-[12px] border border-control bg-background pl-3 pr-8 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  {selectable.map((s) => (
                    <option key={s} value={s}>
                      {t(taskStatusLabels[s])}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <TaskFacts task={task} today={today} explained={explained} />

          {waiting.length > 0 && (
            <p className="mt-2 text-sm">
              <span className="font-semibold">{t("Finish first")}:</span> {waiting.map((w) => taskTitle(w, t)).join("; ")}
            </p>
          )}

          {askReason && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reason.trim()) return;
                save("not_applicable", { reason: reason.trim() });
                setAskReason(false);
              }}
              className="mt-3 rounded-[12px] bg-sand p-4"
            >
              <label htmlFor={`${id}-reason`} className="block text-sm font-semibold">
                {t("Why doesn't it apply to you?")}
              </label>
              <input
                id={`${id}-reason`}
                required
                autoFocus
                maxLength={300}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t("e.g. The admissions office told me by email")}
                className="mt-2 h-11 w-full rounded-full border border-control bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <div className="mt-3 flex gap-3">
                <button type="submit" disabled={!reason.trim()} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:bg-line disabled:text-muted">
                  {t("Save reason")}
                </button>
                <button type="button" onClick={() => setAskReason(false)} className="px-2 text-sm font-semibold text-muted hover:text-primary">
                  {t("Cancel")}
                </button>
              </div>
            </form>
          )}
          {task.status === "not_applicable" && task.reason && !askReason && (
            <p className="mt-2 text-sm">
              <span className="font-semibold">{t("Your reason")}:</span> {task.reason}
            </p>
          )}

          {noteOpen ? (
            <div className="mt-3">
              <label htmlFor={`${id}-note`} className="block text-sm font-semibold">
                {t("Your note")}
              </label>
              <textarea
                id={`${id}-note`}
                rows={2}
                maxLength={1000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-2 w-full rounded-[12px] border border-control bg-background p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                onClick={() => {
                  save(task.status, { note });
                  setNoteOpen(false);
                }}
                className="mt-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                {t("Save note")}
              </button>
            </div>
          ) : (
            <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
              {task.note && <p className="basis-full whitespace-pre-line rounded-[18px] bg-sand px-3 py-2">{task.note}</p>}
              <button type="button" onClick={() => setNoteOpen(true)} aria-label={t("Note for: {task}", { task: title })} className="font-semibold text-muted underline-offset-2 hover:text-primary hover:underline">
                {task.note ? t("Edit note") : t("Add a note")}
              </button>
              {task.updatedAt && <span className="text-xs text-muted">{t("Updated {date}", { date: formatDate(task.updatedAt.slice(0, 10), locale) })}</span>}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
