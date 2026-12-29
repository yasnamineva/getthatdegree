"use client";

import { useState } from "react";
import Link from "@/components/link";
import { PrimaryButton } from "@/components/form";
import { Icon } from "@/components/icons";
import { Guardrails } from "@/components/guardrails";
import { VerificationBadge } from "@/components/ui";
import { guardrailsFor } from "@/lib/guardrails";
import { routeFor } from "@/lib/routes";
import { getUniversity } from "@/lib/catalog";
import { confirmedDates, openDates } from "@/lib/deadlines";
import { formatDate } from "@/lib/format";
import { canStartApplication, studentActions, useStudent } from "@/lib/student-store";
import { draftChecklist, targetRound, taskTitle, type Task } from "@/lib/tasks";
import type { Programme } from "@/lib/types";
import { useLocale, useT } from "@/i18n/client";
import { ConfirmedDates, OpenDates } from "../date-list";
import { alreadyExplained } from "@/lib/glossary";
import { TaskFacts } from "../task-list";

const card = "rounded-[18px] border border-line bg-background p-6";

/** Warnings that matter before and after starting. */
export function ProgrammeWarnings({ programme, today }: { programme: Programme; today: string }) {
  const t = useT();
  const { round, open } = targetRound(programme, today);
  const warnings = [
    !programme.record && t("We haven't checked this programme's requirements and dates yet. The plan below only has general steps, so read the official page first."),
    programme.record?.activeForIntake === false && t("The official pages suggest this programme isn't open for this intake. Ask the university before you start."),
    programme.record?.activeForIntake === null && t("We couldn't confirm that this programme takes students for this intake. Check the official page."),
    round && !open && t("The confirmed application deadline for this intake has passed. Ask the university whether you can still apply."),
  ].filter((w) => typeof w === "string");
  if (warnings.length === 0) return null;
  return (
    <div className="flex gap-3 rounded-[18px] border border-magenta bg-background p-5 text-sm leading-[1.6]">
      <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0 text-magenta" />
      <div className="space-y-2">
        {warnings.map((w) => (
          <p key={w}>{w}</p>
        ))}
        <a href={programme.sourceUrl} target="_blank" rel="noreferrer" className="inline-block font-semibold text-primary underline underline-offset-2">
          {t("Official page")} ↗
        </a>
      </div>
    </div>
  );
}

/** The plan is shown first; the application is created only when the student confirms it. */
export function ReviewPlan({ programme, today }: { programme: Programme; today: string }) {
  const t = useT();
  const locale = useLocale();
  const state = useStudent();
  const [read, setRead] = useState(false);
  const check = canStartApplication(state, programme.id);
  const tasks = draftChecklist(programme, today, { grade: state.details.grade, start: today });
  const own = tasks.filter((x) => x.kind !== "route" && x.kind !== "school");
  const school = tasks.filter((x) => x.kind === "school");
  const general = tasks.filter((x) => x.kind === "route");
  const dates = confirmedDates(programme)
    .filter((d) => d.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const open = openDates(programme, today);

  return (
    <div className="min-w-0 space-y-8">
      <section className="navy-band rounded-[18px] p-6 text-white shadow-soft sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-cyan">{t("Draft plan")}</p>
        <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight">{t("Look through the plan before you start")}</h2>
        <p className="mt-3 max-w-xl leading-[1.6] text-white/85">{t("Nothing is created yet. Read the tasks and dates, then start the application at the bottom of the page.")}</p>
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-white/70">{t("Intake")}</dt>
            <dd className="mt-0.5 font-semibold">{programme.intake}</dd>
          </div>
          <div>
            <dt className="text-white/70">{t("Our data")}</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2">
              {programme.status === "unverified" && (
                <span className="rounded-[6px] bg-white">
                  <VerificationBadge status={programme.status} />
                </span>
              )}
              {programme.lastVerified && t("checked {date}", { date: formatDate(programme.lastVerified, locale) })}
            </dd>
          </div>
        </dl>
      </section>

      <ProgrammeWarnings programme={programme} today={today} />
      <Guardrails items={guardrailsFor(state, today, programme.id, true)} />

      <section className={card}>
        <h2 className="font-serif text-2xl font-bold">{t("Confirmed dates")}</h2>
        {dates.length ? <ConfirmedDates dates={dates} today={today} /> : <p className="mt-3 text-sm text-muted">{t("No confirmed upcoming dates for this intake yet.")}</p>}
        {open.length > 0 && (
          <>
            <h3 className="mt-6 border-t border-line pt-5 font-serif text-lg font-bold">{t("Dates still to confirm")}</h3>
            <OpenDates dates={open} />
          </>
        )}
      </section>

      <DraftTasks title={t("For this programme")} lead={programme.record ? t("From the official pages. Tasks marked conditional apply only in some cases.") : undefined} tasks={own} today={today} />
      <DraftTasks
        title={t("Step by step: {route}", { route: t(routeFor(programme, getUniversity(programme.universityId).country).name) })}
        lead={t("How this application system works, in order.")}
        tasks={general}
        today={today}
      />
      {school.length > 0 && <DraftTasks title={t("At your school in Bulgaria")} lead={t("Your maturas and diploma. These steps are the same for all your applications.")} tasks={school} today={today} />}

      <section className={card}>
        <h2 className="font-serif text-2xl font-bold">{t("Start this application")}</h2>
        <p className="mt-2 text-sm leading-[1.6] text-muted">
          {t("You can change any task, add notes or remove the application later. No reminders are turned on.")}
        </p>
        {check.ok ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!read) return;
              studentActions.startApplication(programme.id, today);
              window.scrollTo({ top: 0 });
            }}
            className="mt-5"
          >
            <label className="flex cursor-pointer items-start gap-3 rounded-[18px] border border-control p-4 text-sm font-semibold">
              <input type="checkbox" required checked={read} onChange={(e) => setRead(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
              {t("I've read the plan and want to use it for {intake}.", { intake: programme.intake })}
            </label>
            <div className="mt-5">
              <PrimaryButton>{t("Start application")}</PrimaryButton>
            </div>
          </form>
        ) : (
          <p className="mt-5 rounded-[18px] bg-sand p-4 text-sm">
            <span className="font-semibold">{t(check.reason)}.</span>{" "}
            <Link href="/packages" className="font-semibold text-primary underline underline-offset-2">
              {t("See packages")}
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}

function DraftTasks({ title, lead, tasks, today }: { title: string; lead?: string; tasks: Task[]; today: string }) {
  const t = useT();
  const explained = alreadyExplained(tasks.map((x) => (x.detail && x.detail !== x.title ? t(x.detail) : "")), useLocale());
  return (
    <section className={card}>
      <h2 className="font-serif text-2xl font-bold">
        {title} <span className="text-lg text-muted">({tasks.length})</span>
      </h2>
      {lead && <p className="mt-1 text-sm text-muted">{lead}</p>}
      <ol className="mt-3 divide-y divide-line">
        {tasks.map((task, i) => (
          <li key={task.id} className="py-4">
            <p className="font-semibold leading-snug">{taskTitle(task, t)}</p>
            <TaskFacts task={task} today={today} explained={explained[i]} />
          </li>
        ))}
      </ol>
    </section>
  );
}
