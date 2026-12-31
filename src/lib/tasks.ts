// Application checklists (instructions §5.4, §10.3): what the sourced record
// asks for, plus the general steps of the application route as guidance.
// Pure functions over the student state. Dates come only from confirmed
// deadlines; anything counted back from them is labelled as our suggestion.

import { isSubmitted } from "@/lib/application-status";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { isConfirmedDate } from "@/lib/deadlines";
import { documentTypes, documentTypesOf, mentionsTranslation, onlyTranslation } from "@/lib/documents";
import { isStaleDate, type DateRecord, type RequirementRecord, type ResponsibleParty } from "@/lib/evidence";
import { routeFor, type ApplicationRoute, type RouteStep } from "@/lib/routes";
import { matura } from "@/lib/matura";
import { SCHOOL_PREFIX, schoolSteps, taskKey } from "@/lib/school-steps";
import type { Application, StudentState, TaskStatus } from "@/lib/student-state";
import type { T } from "@/i18n/translate";
import type { Programme } from "@/lib/types";

export { applicationStatusLabels } from "@/lib/application-status";

/** `school` tasks are shared by all applications. `saved` is an item the student ticked in an earlier checklist that the record doesn't list. */
export type TaskKind = "requirement" | "document" | "date" | "confirm" | "submit" | "route" | "school" | "saved";

/** `guidance` = a general step of the application route, not a fact about this programme. */
export type Necessity = "required" | "conditional" | "optional" | "guidance";

export type Task = {
  /** Stable within the programme; stored as `${programmeId}:${id}`. */
  id: string;
  programmeId: string;
  kind: TaskKind;
  /** English source text; may contain {placeholders} filled from titleVars. Render with taskTitle(). */
  title: string;
  titleVars?: Record<string, string>;
  /** Why it is needed; may use {placeholders} from whyVars. */
  why: string;
  whyVars?: Record<string, string>;
  /** The source's own rule, or how to do the step. */
  detail?: string;
  necessity: Necessity;
  /** For conditional items: when it applies. Missing means the source doesn't say. */
  condition?: string;
  conditionVars?: Record<string, string>;
  responsible: ResponsibleParty;
  /** Format or specification, only when sourced. */
  format?: string;
  source?: { url: string; checkedAt?: string };
  /** ISO date; undefined when no confirmed deadline gives us one. */
  due?: string;
  /** `official` = stated by the source; `suggested` = our recommended buffer before an official date. */
  dueKind?: "official" | "suggested";
  /** Ids of tasks that should be finished first. */
  dependsOn: string[];
  status: TaskStatus;
  /** Completed, or doesn't apply. */
  done: boolean;
  note?: string;
  reason?: string;
  updatedAt?: string;
  /** A pre-submission task on an application that is already submitted: never reported as overdue. */
  superseded?: boolean;
  /** Happens when the university calls you, so it can't block submitting. */
  afterApplying?: boolean;
  /** A paper this student only gets in June, after the application deadline. */
  later?: boolean;
};

export const taskStatusLabels: Record<TaskStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  blocked: "Blocked",
  completed: "Completed",
  not_applicable: "Doesn't apply to me",
};

export const necessityLabels: Record<Necessity, string> = {
  required: "Required",
  conditional: "Conditional",
  optional: "Optional",
  guidance: "General guidance",
};

export const responsibleLabels: Record<ResponsibleParty, string> = {
  student: "You",
  school: "Your school",
  referee: "Your referee",
  translator: "A translator",
  university: "The university",
  test_provider: "The test provider",
};

/** Our recommended safety buffers, in days before the official date. Never requirements. */
export const DOCUMENT_BUFFER_DAYS = 14;
export const SUBMIT_BUFFER_DAYS = 7;

export function isOpenApplication(application: Application) {
  return application.status !== "rejected" && application.status !== "withdrawn";
}

export function addDays(iso: string, days: number) {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Confirmed application deadlines, one per round, earliest first. */
export function applicationRounds(programme: Programme) {
  return programme.deadlines.filter((d) => d.kind === "application").sort((a, b) => a.date.localeCompare(b.date));
}

/** The round to plan for: the next one still open, else the last one that passed. */
export function targetRound(programme: Programme, today?: string) {
  const rounds = applicationRounds(programme);
  const next = today ? rounds.find((d) => d.date >= today) : rounds[0];
  return { round: next ?? rounds.at(-1), open: next !== undefined, others: rounds.filter((d) => d !== (next ?? rounds.at(-1)) && (!today || d.date >= today)) };
}

/** Where the student submits: the sourced portal, else the best official page we have. */
export function officialPortal(programme: Programme): { name: string | null; url: string } {
  return programme.record?.applicationPortal ?? { name: null, url: programme.record?.admissionsUrl ?? programme.sourceUrl };
}

type Draft = Omit<Task, "programmeId" | "status" | "done">;

const requirementTitles: Record<RequirementRecord["type"], string> = {
  academic: "Check you meet the academic requirement",
  subject: "Check your school subjects",
  language: "Prove your language level",
  admission_test: "Take the admission test",
  selection: "Prepare for the selection procedure",
  interview: "Prepare for the interview",
  portfolio: "Prepare your portfolio",
  document: "Prepare: {document}",
  other: "Meet another requirement",
};

const documentOwner: Partial<Record<string, ResponsibleParty>> = { diploma: "school", transcript: "school", interim: "school", matura: "school", references: "referee" };

const afterOffer = /\b(admitted|enrol|after you pass|if you pass|after (an|the|your) offer)\b/i;

/** A language certificate some universities want only from those they admit. */
const languageAtEnrolment = /\b(to be admitted|by personal admission|(when|before) you enrol|to enrol|at enrolment)\b/i;

/** The university holds its own test after applications close, or only for those it invites. Its day is listed as a date. */
function testComesLater(r: RequirementRecord, dates: DateRecord[], close: string | undefined) {
  if (r.type !== "admission_test") return false;
  if (/\binvites?\b/i.test(r.condition ?? "")) return true;
  return close !== undefined && dates.some((d) => d.type === "selection" && d.date && d.date > close && /\b(test|exam|examination|assessment)s?\b/i.test(d.label));
}

function requirementTasks(r: RequirementRecord, suggestedDue: string | undefined, testLater = false): Draft[] {
  const source = r.evidence[0] && { url: r.evidence[0].url, checkedAt: r.evidence[0].checkedAt };
  const type = r.type === "document" ? documentTypesOf(r.summary)[0] : undefined;
  const translationOnly = r.type === "document" && onlyTranslation(r.summary);
  const uncertain = r.status !== "sourced";
  // Papers for after an offer can't be due before the application deadline.
  if (r.mandatory === "conditional" && afterOffer.test(`${r.condition ?? ""} ${r.summary}`)) suggestedDue = undefined;
  // These happen when the university says so, usually after the application.
  const afterApplying = testLater || r.type === "selection" || r.type === "interview" || (r.type === "language" && languageAtEnrolment.test(r.summary)) || undefined;
  if (afterApplying) suggestedDue = undefined;
  const owner = r.value?.responsible;
  const base: Draft = {
    id: `req:${r.id}`,
    kind: r.type === "document" ? "document" : "requirement",
    title: translationOnly
      ? "Get the translation"
      : r.type === "document"
        ? type
          ? "Prepare: {document}"
          : r.summary
        : r.type === "admission_test" && r.mandatory === "optional"
          ? "Admission test: read what the source says"
        : r.type === "admission_test" && r.value?.admissionTest
          ? "Take the test: {test}"
          : requirementTitles[r.type],
    titleVars: type && !translationOnly ? { document: documentTypes[type].label } : r.type === "admission_test" && r.value?.admissionTest ? { test: r.value.admissionTest } : undefined,
    why:
      r.status === "conflicting"
        ? "Official pages disagree about this. Ask the admissions office before you rely on it."
        : uncertain
          ? "We couldn't confirm this on an official page. Check it with the university."
          : "The official source lists it for: {category}.",
    whyVars: { category: r.applicantCategory },
    detail: r.summary,
    necessity: r.mandatory,
    condition: r.mandatory === "conditional" ? r.condition : undefined,
    responsible: owner && (owner !== "translator" || translationOnly) ? owner : translationOnly ? "translator" : (type && documentOwner[type]) || "student",
    format: uncertain ? undefined : r.value?.format,
    source,
    due: suggestedDue,
    dueKind: suggestedDue ? "suggested" : undefined,
    afterApplying,
    dependsOn: [],
  };
  // One rule often covers a document and its translation: two jobs, in order.
  if (r.type !== "document" || translationOnly || !mentionsTranslation(`${r.summary} ${r.value?.format ?? ""}`)) return [base];
  const translation: Draft = {
    ...base,
    id: `req:${r.id}:translation`,
    title: type ? "Get the translation: {document}" : "Get the translation",
    // "...or a translation if it isn't in English" must not read as required for everyone.
    necessity: r.mandatory === "required" && /\btranslat\w*[^.;]*\b(if|unless|where)\b/i.test(`${r.summary} ${r.value?.format ?? ""}`) ? "conditional" : r.mandatory,
    condition: r.condition ?? (r.mandatory === "required" ? "Only if the rule in the source applies to your document." : undefined),
    responsible: "translator",
    dependsOn: [base.id],
  };
  if (translation.necessity !== "conditional") delete translation.condition;
  return [base, translation];
}

/** Date types that are something to do; opening and decision dates are listed with the deadlines only. */
const dateTasks: Partial<Record<DateRecord["type"], { optional?: boolean; why: string }>> = {
  document_upload: { why: "The source gives this date for documents." },
  payment: { why: "The source gives this date for a payment." },
  scholarship: { optional: true, why: "Only needed if you want this scholarship." },
  housing: { optional: true, why: "Only needed if you want this housing." },
  test_booking: { why: "The source gives this date for an admission test." },
  selection: { why: "Part of the selection procedure." },
  enrolment: { why: "You confirm your place by enrolling." },
};

/** A task to look up a date we can't confirm, or haven't checked recently. */
function confirmTask(d: DateRecord, programme: Programme, anchor: string | undefined, today: string | undefined): Draft | null {
  const evidence = d.evidence[0];
  const source = evidence ? { url: evidence.url, checkedAt: evidence.checkedAt } : { url: programme.record?.admissionsUrl ?? programme.sourceUrl };
  const main = d.type === "application_close";
  if (!main && !dateTasks[d.type]) return null;
  const several = (programme.record?.dates ?? []).filter((x) => x.type === "application_close").length > 1;
  const confirmed = isConfirmedDate(d);
  const stale = confirmed && today !== undefined && d.date! >= today && isStaleDate(evidence.checkedAt, today);
  if (confirmed && !stale) return null;
  return {
    id: `confirm:${d.id}`,
    kind: "confirm",
    title: main && !anchor && !several ? "Confirm the deadline" : "Confirm the date: {date}",
    titleVars: main && !anchor && !several ? undefined : { date: d.label },
    why: d.conflict
      ? "Official pages disagree about this date."
      : stale
        ? "We checked this date more than a month ago. Make sure it hasn't changed."
        : "We don't have a confirmed date for this intake.",
    detail: [d.conflict, d.note].filter(Boolean).join(" ") || undefined,
    necessity: main ? "required" : "conditional",
    condition: main ? undefined : "If you get to this step. Who it's for: {category}.",
    conditionVars: main ? undefined : { category: d.applicantCategory },
    responsible: "student",
    source,
    dependsOn: [],
  };
}

function confirmedDateTask(d: DateRecord, target: ReturnType<typeof targetRound>, today: string | undefined): Draft | null {
  const meta = dateTasks[d.type];
  const evidence = d.evidence[0];
  if (!meta || !d.date || !isConfirmedDate(d)) return null;
  const required = d.type === "document_upload" && d.applicantCategory === target.round?.applicantCategory;
  return {
    id: `date:${d.id}`,
    kind: "date",
    title: d.label,
    why: meta.why,
    detail: d.note,
    necessity: meta.optional ? "optional" : required ? "required" : "conditional",
    condition: meta.optional || required ? undefined : "If you get to this step. Who it's for: {category}.",
    conditionVars: meta.optional || required ? undefined : { category: d.applicantCategory },
    // Belonged to an earlier round, or was never compulsory: past, but not a missed duty.
    superseded: (today !== undefined && d.date < today && (!required || target.open)) || undefined,
    responsible: "student",
    source: { url: evidence.url, checkedAt: evidence.checkedAt },
    due: d.date,
    dueKind: "official",
    dependsOn: [],
  };
}

const thisCycle = (programme: Programme) => programme.intake.includes("2027");

const atSchool = (programme: Programme, grade: number | undefined) => programme.level === "bachelor" && (grade === undefined || grade < 13);

/** The diploma and matura results of someone still at school don't exist yet when most deadlines pass. */
export function diplomaComesLater(programme: Programme, grade: number | undefined, by: string | undefined) {
  return atSchool(programme, grade) && by !== undefined && by <= matura.results;
}

/** The rule itself says what someone still at school sends instead. */
const forPupils = /\bif you|final year|still at school|your grades|or the certificate|school report|graduat\w+ (this|in) /i;

/** The rule names only the final papers, not grades so far. */
export function onlyFinalPapers(summary: string) {
  if (forPupils.test(summary)) return false;
  const types = documentTypesOf(summary);
  return types.length > 0 && types.every((x) => x === "diploma" || x === "matura");
}

/** Steps at the student's Bulgarian school. None for graduates or master's programmes. */
function schoolTasks(programme: Programme, options: PlanOptions, suggestedDue: string | undefined, listed: Draft[], today: string | undefined): Draft[] {
  if (!atSchool(programme, options.grade)) return [];
  const abroad = getUniversity(programme.universityId).country !== "Bulgaria";
  // Someone in 11th grade or below sits the maturas in a later year.
  const dated = thisCycle(programme) && (options.grade === undefined || options.grade === 12);
  return schoolSteps
    .filter((s) => (abroad || !s.abroadOnly) && !(s.id === "interim" && listed.some((d) => d.responsible === "school" && !d.later)))
    .map((s): Draft => {
      const due = s.id === "interim" ? suggestedDue : dated ? s.on : undefined;
      return {
        id: `${SCHOOL_PREFIX}${s.id}`,
        kind: "school",
        title: s.title,
        why: "You need it whichever university you choose. Tick it once and it's done in all your applications.",
        detail: s.detail,
        necessity: "guidance",
        responsible: s.who ?? "student",
        source: { url: s.source, checkedAt: s.checkedAt },
        due,
        dueKind: due ? (s.id === "interim" ? "suggested" : "official") : undefined,
        superseded: (today !== undefined && due !== undefined && due < today && (s.event || today > matura.bulgarian)) || undefined,
        dependsOn: [],
      };
    });
}

/** Official date first; otherwise counted back from the deadline and never earlier than the day the student began. */
function routeStepDue(step: RouteStep, programme: Programme, planFrom: string | undefined, start: string | undefined): Pick<Task, "due" | "dueKind"> {
  if (step.on && thisCycle(programme) && (!step.onAfter || (planFrom && planFrom >= step.onAfter))) return { due: step.on, dueKind: "official" };
  if (!planFrom || step.offsetDays === undefined) return {};
  return { due: fromStart(addDays(planFrom, Math.min(step.offsetDays, -SUBMIT_BUFFER_DAYS)), planFrom, start), dueKind: "suggested" };
}

/** A late starter gets a week for steps whose ideal date is gone, instead of a list of missed dates. */
function fromStart(ideal: string, deadline: string, start: string | undefined) {
  if (!start || ideal >= start) return ideal;
  const soon = addDays(start, SUBMIT_BUFFER_DAYS);
  const last = addDays(deadline, -1);
  if (soon < last) return soon;
  // Starting on the last day: everything is for today.
  return last > start ? last : start;
}

export type PlanOptions = {
  /** School year; 13 or more means graduated. */
  grade?: number;
  /** The day the student starts the plan. Suggested dates never fall before it. */
  start?: string;
};

/** Names the exact page for a step; own-portal routes point to the programme's admissions page. */
const stepSource = (step: RouteStep, route: ApplicationRoute, programme: Programme) =>
  step.source ?? (route.ownPortal ? (programme.record?.admissionsUrl ?? programme.sourceUrl) : route.url);

/** The checklist before the student has touched it; shown for review before an application starts. */
export function draftChecklist(programme: Programme, today?: string, options: PlanOptions = {}): Task[] {
  const record = programme.record;
  const target = targetRound(programme, today);
  const anchor = target.round?.date;
  // Nothing sensible to suggest once every deadline has passed.
  const planFrom = target.open ? anchor : undefined;
  const upload = (record?.dates ?? [])
    .filter((d) => d.type === "document_upload" && isConfirmedDate(d) && d.applicantCategory === target.round?.applicantCategory && (!today || d.date! >= today))
    .map((d) => d.date!);
  const documentsBy = planFrom && [...upload, planFrom].sort()[0];
  const suggestedDue = documentsBy && fromStart(addDays(documentsBy, -DOCUMENT_BUFFER_DAYS), documentsBy, options.start);

  const drafts: Draft[] = (record?.dates ?? []).map((d) => confirmTask(d, programme, anchor, today)).filter((d) => d !== null);
  // Exactly one reason to look the deadline up, even when the record doesn't mention it.
  const passed = anchor !== undefined && !target.open;
  if (passed ? !drafts.some((d) => d.title === "Confirm the deadline") : !(record?.dates ?? []).some((d) => d.type === "application_close")) {
    drafts.unshift({
      id: "confirm:application-deadline",
      kind: "confirm",
      title: passed ? "Ask whether you can still apply" : "Confirm the deadline",
      why: passed ? "The confirmed deadline for this intake has passed." : "We don't have a confirmed date for this intake.",
      necessity: "required",
      responsible: "student",
      source: { url: record?.admissionsUrl ?? programme.sourceUrl },
      dependsOn: [],
    });
  }
  if (!record?.requirements.some((r) => r.type === "document")) {
    drafts.push({
      id: "confirm:documents",
      kind: "confirm",
      title: "Find out which documents are needed",
      why: "We haven't confirmed this programme's document list yet.",
      necessity: "required",
      responsible: "student",
      source: { url: record?.admissionsUrl ?? programme.sourceUrl },
      dependsOn: [],
    });
  }

  const requirements = (record?.requirements ?? []).flatMap((r) => requirementTasks(r, suggestedDue, testComesLater(r, record?.dates ?? [], anchor)));
  if (atSchool(programme, options.grade) && planFrom) {
    const later = diplomaComesLater(programme, options.grade, planFrom);
    for (const r of requirements) {
      if (r.kind !== "document" || !r.detail || !onlyFinalPapers(r.detail)) continue;
      // Due after June: needed to apply, but no date before the diploma exists.
      if (later) Object.assign(r, { later: true, afterApplying: true });
      if (later || (r.due && r.due <= matura.results)) Object.assign(r, { due: undefined, dueKind: undefined });
      if (r.dependsOn.length === 0) r.dependsOn = [`${SCHOOL_PREFIX}diploma`];
    }
  }
  const originals = requirements.filter((r) => r.kind === "document" && r.responsible === "school").map((r) => r.id);
  for (const r of requirements) if (r.responsible === "translator" && r.dependsOn.length === 0) r.dependsOn = originals.filter((id) => id !== r.id);
  drafts.push(...requirements);
  drafts.push(...(record?.dates ?? []).map((d) => confirmedDateTask(d, target, today)).filter((d) => d !== null));

  drafts.push({
    id: "submit",
    kind: "submit",
    title: "Submit it yourself in the official portal",
    why: "GetThatDegree doesn't send applications. You submit in the official portal, then confirm it here.",
    necessity: "required",
    responsible: "student",
    detail: record?.dates.find((d) => d.id === target.round?.id)?.note,
    source: { url: target.round?.sourceUrl ?? officialPortal(programme).url, checkedAt: target.round?.checkedAt },
    due: anchor,
    dueKind: anchor ? "official" : undefined,
    dependsOn: requirements.filter((r) => r.kind === "document" && r.necessity === "required" && !r.later).map((r) => r.id),
  });

  drafts.push(...schoolTasks(programme, options, suggestedDue, requirements, today));

  const route = routeFor(programme, getUniversity(programme.universityId).country);
  drafts.push(
    ...route.steps.map((step): Draft => {
      const when = routeStepDue(step, programme, planFrom, options.start);
      return {
        id: `route:${step.id}`,
        kind: "route",
        title: step.title,
        why: "A usual step on this application route. Check whether it applies to your programme.",
        detail: step.detail,
        necessity: "guidance",
        responsible: step.who ?? "student",
        source: { url: stepSource(step, route, programme) },
        ...when,
        dependsOn: [],
      };
    }),
  );
  return sortTasks(drafts.map((d) => ({ ...d, programmeId: programme.id, status: "not_started", done: false })));
}

/** By date; undated tasks that need an answer first, other undated ones last. Stable otherwise. */
function sortTasks(tasks: Task[]) {
  const key = (t: Task) => (t.kind === "confirm" ? "0" : (t.due ?? (t.kind === "submit" ? "9998" : t.kind === "route" || t.kind === "school" ? "9999" : "9997")));
  return tasks.sort((a, b) => key(a).localeCompare(key(b)));
}

export function tasksFor(state: StudentState, application: Application, today?: string): Task[] {
  const programme = getProgramme(application.programmeId);
  if (!programme) return [];
  return applyProgress(draftChecklist(programme, today, { grade: state.details.grade, start: application.startedAt }), state, application, targetRound(programme, today).round?.date);
}

/** Drops repeats of a school task that several applications share. */
export function withoutRepeats(tasks: Task[]) {
  const seen = new Set<string>();
  return tasks.filter((t) => {
    if (t.kind !== "school") return true;
    if (seen.has(t.id)) return false;
    return seen.add(t.id);
  });
}

/** Adds the student's own statuses and notes to a checklist. */
export function applyProgress(draft: Task[], state: Pick<StudentState, "tasks" | "taskStates">, application: Application, anchor?: string): Task[] {
  const pid = application.programmeId;
  const submitted = isSubmitted(application.status);
  const listed = new Set(draft.flatMap((t) => (t.detail ? [t.detail] : [])));
  // Ticks from the first checklist stay visible even when no sourced requirement matches them.
  const saved: Task[] = Object.entries(application.documents)
    .filter(([name, ticked]) => ticked && !listed.has(name))
    .map(([name]) => ({
      id: `doc:${name}`,
      programmeId: pid,
      kind: "saved",
      title: "Prepare: {document}",
      titleVars: { document: name },
      why: "You ticked this in an earlier version of your checklist. We have no official source for it.",
      necessity: "optional",
      responsible: "student",
      dependsOn: [],
      status: "completed",
      done: true,
    }));

  return [...draft, ...saved].map((task) => {
    const own = state.taskStates[taskKey(pid, task.id)];
    const before = Boolean(state.tasks[`${pid}:${task.id}`]) || (task.kind === "document" && !task.id.endsWith(":translation") && Boolean(task.detail && application.documents[task.detail]));
    let status: TaskStatus = own?.status ?? (before ? "completed" : task.status);
    // Only the student's submission confirmation completes this one.
    if (task.kind === "submit") status = submitted ? "completed" : status === "completed" ? "not_started" : status;
    const done = status === "completed" || status === "not_applicable";
    return {
      ...task,
      status,
      done,
      note: own?.note,
      reason: own?.reason,
      updatedAt: task.kind === "submit" && submitted ? (application.submission?.confirmedAt ?? own?.updatedAt) : own?.updatedAt,
      superseded: task.superseded || (submitted && !done && task.kind !== "school" && (task.kind === "confirm" || Boolean(task.due && anchor && task.due <= anchor))) || undefined,
    };
  });
}

/** Unfinished tasks this one depends on. */
export function waitingFor(task: Task, tasks: Task[]) {
  return tasks.filter((t) => task.dependsOn.includes(t.id) && !t.done);
}

/** Text with placeholder values translated too. */
export function fill(t: T, text: string, vars?: Record<string, string>) {
  return vars ? t(text, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, t(v)]))) : t(text);
}

/** Task title in the current language. */
export const taskTitle = (task: Pick<Task, "title" | "titleVars">, t: T) => fill(t, task.title, task.titleVars);

/** Tasks that don't apply are left out of the count. */
export function progress(tasks: Task[]) {
  const counted = tasks.filter((t) => t.status !== "not_applicable");
  const done = counted.filter((t) => t.done).length;
  return { done, total: counted.length, ratio: counted.length ? done / counted.length : 0 };
}

/** Not done, not superseded, and due before today. */
export function isLate(task: Task, today: string) {
  return !task.done && !task.superseded && Boolean(task.due && task.due < today);
}

function openTasks(state: StudentState, today?: string) {
  return withoutRepeats(state.applications.filter(isOpenApplication).flatMap((a) => tasksFor(state, a, today))).filter((t) => !t.done && !t.superseded);
}

/** Open tasks due before today, oldest first. */
export function overdue(state: StudentState, today: string) {
  return openTasks(state, today)
    .filter((t) => t.due && t.due < today)
    .sort((a, b) => a.due!.localeCompare(b.due!));
}

/** Open tasks due from today through the next 7 days. */
export function thisWeek(state: StudentState, today: string) {
  const end = addDays(today, 7);
  return openTasks(state, today)
    .filter((t) => t.due && t.due >= today && t.due <= end)
    .sort((a, b) => a.due!.localeCompare(b.due!));
}

/** Open tasks with a date, for the calendar. The programme's own official dates are listed as deadlines instead. */
export function datedTasks(state: StudentState, today?: string) {
  return openTasks(state, today).filter((t) => t.due && (t.dueKind === "suggested" || t.kind === "school" || t.kind === "route"));
}
