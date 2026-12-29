"use client";

import Link from "@/components/link";
import { RemindersPanel } from "@/components/reminders-panel";
import { isSubmitted, statusLabel } from "@/lib/application-status";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { confirmedDates, openDates } from "@/lib/deadlines";
import { formatDate } from "@/lib/format";
import { routeFor } from "@/lib/routes";
import { studentActions, useHydrated, useStudent, type Application } from "@/lib/student-store";
import { isLate, isOpenApplication, officialPortal, progress, targetRound, tasksFor, type Task } from "@/lib/tasks";
import { useToday } from "@/lib/use-today";
import { useLocale, useT } from "@/i18n/client";
import { ConfirmedDates, OpenDates } from "../date-list";
import { StatusSelect, useStatusChange } from "../status-select";
import { TaskList } from "../task-list";
import { Guardrails } from "@/components/guardrails";
import { guardrailsFor } from "@/lib/guardrails";
import { ProgrammeWarnings, ReviewPlan } from "./review";
import { SubmitCheck } from "./submit-check";

const cardClass = "rounded-[18px] border border-line bg-background p-6";

function statusNote({ status, outcome }: Application) {
  if (status === "awaiting_decision" && outcome === "interview")
    return "Prepare for the interview or selection step: re-read your motivation letter, research the programme and practise explaining your choice.";
  if (status === "awaiting_decision" && outcome === "waitlisted")
    return "Keep your other applications moving and reply to the university if it asks you to confirm continued interest.";
  if (status === "offer_received" && outcome === "conditional")
    return "Read the conditions in your offer letter, usually final grades and a language certificate, and note the date by which you must send proof.";
  if (status === "offer_received" && outcome === "accepted") return "Congratulations. Finish enrolment, housing and any visa or registration steps.";
  if (status === "offer_received") return "Compare this offer with your others before the reply deadline. Accepting may require a deposit.";
  if (status === "submitted") return "You told us you submitted it. Watch your email and the official portal for messages from the university.";
  return null;
}

export function Workspace({ programmeId }: { programmeId: string }) {
  const hydrated = useHydrated();
  const state = useStudent();
  const today = useToday();
  const t = useT();
  const application = state.applications.find((a) => a.programmeId === programmeId);

  if (!hydrated || !today) return <p className="py-10 text-muted">{t("Loading your application…")}</p>;
  if (!application) return <ReviewPlan programme={getProgramme(programmeId)!} today={today} />;
  return <Started application={application} today={today} />;
}

function Started({ application, today }: { application: Application; today: string }) {
  const state = useStudent();
  const t = useT();
  const locale = useLocale();
  const { askSubmission, dialog } = useStatusChange(application);
  const programme = getProgramme(application.programmeId)!;
  const tasks = tasksFor(state, application, today);
  const { done, total, ratio } = progress(tasks);
  const late = tasks.filter((task) => isLate(task, today)).length;
  const note = statusNote(application);
  const sent = isSubmitted(application.status);
  const dates = confirmedDates(programme).sort((a, b) => a.date.localeCompare(b.date));
  const open = openDates(programme, today);
  const { others } = targetRound(programme, today);
  const portal = officialPortal(programme);
  const history = application.statusHistory ?? [];

  return (
    <div className="min-w-0 space-y-8">
      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <h2 className="text-sm font-semibold text-muted">{t("Progress")}</h2>
            <p className="mt-1 font-serif text-2xl font-bold">{t("{done} of {total} tasks done", { done, total })}</p>
            {late > 0 && isOpenApplication(application) && (
              <p className="mt-1 text-sm font-semibold text-plum">{late === 1 ? t("1 task is past its date") : t("{n} tasks are past their date", { n: late })}</p>
            )}
          </div>
          <StatusSelect application={application} />
        </div>
        <div className="mt-5 h-1.5 bg-line">
          <div className="h-full bg-primary transition-[width] duration-300" style={{ width: `${ratio * 100}%` }} />
        </div>
        {note && <p className="mt-5 rounded-[18px] border border-line px-4 py-3 text-sm leading-[1.6]">{t(note)}</p>}
        {sent && (
          <div className="mt-5 rounded-[18px] bg-sand px-4 py-3 text-sm leading-[1.6]">
            {application.submission ? (
              <p>
                {t("You confirmed that you submitted it on {date}.", { date: formatDate(application.submission.submittedOn, locale) })}
                {application.submission.reference && ` ${t("Reference: {reference}", { reference: application.submission.reference })}`}
              </p>
            ) : (
              <p>{t("You marked this as submitted earlier. Add the date and reference so you have them to hand.")}</p>
            )}
            <button
              type="button"
              onClick={() => askSubmission({ status: application.status, outcome: application.outcome })}
              className="mt-1 font-semibold text-primary underline underline-offset-2"
            >
              {application.submission ? t("Change these details") : t("Add submission details")}
            </button>
          </div>
        )}
        {history.length > 0 && (
          <details className="mt-4 text-sm">
            <summary className="inline-block cursor-pointer font-semibold text-muted hover:text-primary">{t("Status history")}</summary>
            <ul className="mt-2 space-y-1">
              {history.toReversed().map((h, i) => (
                <li key={`${h.at}-${i}`}>
                  {formatDate(h.at.slice(0, 10), locale)} · <span className="font-semibold">{t(statusLabel(h))}</span> · {t("set by you")}
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <ProgrammeWarnings programme={programme} today={today} />
      <Guardrails items={guardrailsFor(state, today, programme.id)} />

      {!sent && isOpenApplication(application) && <SubmitCheck state={state} application={application} today={today} />}

      <Checklist
        title={t("For this programme")}
        lead={programme.record ? t("From the official pages. Tasks marked conditional apply only in some cases.") : t("We haven't confirmed this programme's requirements yet.")}
        tasks={tasks.filter((x) => x.kind !== "route" && x.kind !== "school")}
        all={tasks}
        today={today}
        onSubmitTask={() => askSubmission()}
      />

      {!sent && (
        <section className="navy-band rounded-[18px] p-6 text-white shadow-soft">
          <h2 className="font-serif text-xl font-bold">{t("You submit it, not GetThatDegree")}</h2>
          <p className="mt-2 max-w-xl text-sm leading-[1.6] text-white/85">
            {t("When everything is ready, send the application yourself in the official portal. Then come back and record the date.")}
          </p>
          {others.length > 0 && (
            <p className="mt-3 text-sm text-white/85">
              <span className="font-semibold">{t("Other confirmed dates to apply")}:</span>{" "}
              {others.map((d) => `${t(d.label)}: ${formatDate(d.date, locale)}`).join("; ")}
            </p>
          )}
          <a href={portal.url} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary">
            {portal.name ? t("Open {portal}", { portal: portal.name }) : t("Open the university's official page")} ↗
          </a>
        </section>
      )}

      <Checklist
        title={t("Step by step: {route}", { route: t(routeFor(programme, getUniversity(programme.universityId).country).name) })}
        lead={t("How this application system works, in order. Mark a step as not needed if it doesn't apply to your programme.")}
        tasks={tasks.filter((x) => x.kind === "route")}
        all={tasks}
        today={today}
      />

      {tasks.some((x) => x.kind === "school") && (
        <Checklist
          title={t("At your school in Bulgaria")}
          lead={t("Your maturas and diploma. These steps are the same for all your applications: tick them once.")}
          tasks={tasks.filter((x) => x.kind === "school")}
          all={tasks}
          today={today}
        />
      )}

      <section className={cardClass}>
        <h2 className="font-serif text-2xl font-bold">{t("Confirmed dates")}</h2>
        {dates.length ? <ConfirmedDates dates={dates} today={today} /> : <p className="mt-3 text-sm text-muted">{t("No confirmed dates for this intake yet.")}</p>}
        {open.length > 0 && (
          <>
            <h3 className="mt-4 border-t border-line pt-5 font-serif text-lg font-bold">{t("Dates still to confirm")}</h3>
            <OpenDates dates={open} />
          </>
        )}
        <Link href="/deadlines" className="mt-4 inline-block text-sm font-semibold text-primary hover:text-primary-hover">
          {t("All deadlines and calendar export")} →
        </Link>
      </section>

      {isOpenApplication(application) && <RemindersPanel programmeIds={[programme.id]} />}

      <div className="text-right">
        <button
          type="button"
          onClick={() => {
            if (confirm(t("Remove this application with its task statuses and notes?"))) studentActions.removeApplication(programme.id);
          }}
          className="text-sm font-semibold text-muted hover:text-plum"
        >
          {t("Remove application")}
        </button>
      </div>
      {dialog}
    </div>
  );
}

function Checklist({ title, lead, tasks, all, today, onSubmitTask }: { title: string; lead: string; tasks: Task[]; all: Task[]; today: string; onSubmitTask?: () => void }) {
  const t = useT();
  const todo = tasks.filter((x) => !x.done);
  const finished = tasks.filter((x) => x.done);
  return (
    <section className={cardClass}>
      <h2 className="font-serif text-2xl font-bold">{title}</h2>
      <p className="mt-1 text-sm text-muted">{lead}</p>
      {todo.length === 0 ? (
        <p className="mt-4 text-sm font-semibold">{t("Everything on this list is done.")}</p>
      ) : (
        <TaskList tasks={todo} all={all} today={today} onSubmitTask={onSubmitTask} />
      )}
      {finished.length > 0 && (
        <details className="mt-4 border-t border-line pt-4">
          <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-primary">{t("Done or not needed ({n})", { n: finished.length })}</summary>
          <TaskList tasks={finished} all={all} today={today} />
        </details>
      )}
    </section>
  );
}
