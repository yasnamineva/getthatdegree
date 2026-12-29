"use client";

// Counsellor dashboard UI. Data comes from counsellor-app.tsx (Supabase) or
// the demo fixtures; this file only renders and calls back.

import { uniName } from "@/lib/university-name";
import { useMemo, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { useLocale, useT } from "@/i18n/client";
import { ALL_CLASSES, caseloadCsv, classList, compareClasses, inClass, NO_CLASS, riskLabels, riskOrder, type CaseloadRow, type Risk } from "@/lib/caseload";
import { formatDate } from "@/lib/format";
import type { StudentState } from "@/lib/student-store";
import { Colleagues } from "./colleagues";
import { ClassOverview, JoinSheet } from "./print-sheets";
import { StudentPanel, type Brief, type Note } from "./student-panel";

export type CaseloadStudent = { id: string; name: string; classLabel: string | null; updatedAt: string | null; state: Partial<StudentState>; row: CaseloadRow };
export type School = { id: string; name: string; city: string | null; verified: boolean };

export type DashboardActions = {
  loadNotes: (studentId: string) => Promise<Note[]>;
  addNote: (studentId: string, body: string) => Promise<Note | null>;
  deleteNote: (noteId: string) => Promise<void>;
  /** False when it could not be saved. */
  setClass: (studentIds: string[], label: string) => Promise<boolean>;
  removeStudent: (studentId: string) => Promise<void>;
  reload: () => void;
  brief: (studentId: string) => Promise<Brief>;
};

export const riskStyles: Record<Risk, string> = {
  "at-risk": "bg-magenta/10 text-magenta",
  watch: "bg-amber/20 text-[#8a5a00]",
  "on-track": "bg-[#1b6cb0]/10 text-[#1b6cb0]",
};

type SortKey = "risk" | "name" | "class" | "deadline" | "strength" | "active";

export function Dashboard({
  school,
  codes,
  students,
  staffCount,
  demo,
  actions,
}: {
  school: School;
  codes: { join_code: string; staff_code: string } | null;
  students: CaseloadStudent[];
  staffCount: number;
  demo: boolean;
  actions: DashboardActions;
}) {
  const t = useT();
  const locale = useLocale();
  const [tab, setTab] = useState<"caseload" | "deadlines" | "school">("caseload");
  const [filter, setFilter] = useState<Risk | "all">("all");
  const [klass, setKlass] = useState(ALL_CLASSES);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("risk");
  const [openId, setOpenId] = useState<string | null>(null);

  const [selected, setSelected] = useState<string[]>([]);
  const [printing, setPrinting] = useState<"overview" | "join" | null>(null);

  const classes = useMemo(() => classList(students), [students]);
  const unlabelled = students.some((s) => !s.classLabel);
  // A class disappears from the list when its last student is moved.
  const inUse = klass === NO_CLASS ? unlabelled : classes.includes(klass);
  const activeClass = inUse ? klass : ALL_CLASSES;
  const group = useMemo(() => students.filter((s) => inClass(s, activeClass)), [students, activeClass]);
  const counts = useMemo(() => {
    const c = { "at-risk": 0, watch: 0, "on-track": 0 } as Record<Risk, number>;
    group.forEach((s) => c[s.row.risk]++);
    return c;
  }, [group]);
  const soon = group.reduce((n, s) => n + s.row.deadlines.filter((d) => d.days <= 14).length, 0);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = group.filter((s) => (filter === "all" || s.row.risk === filter) && (!q || s.name.toLowerCase().includes(q)));
    const cmp: Record<SortKey, (a: CaseloadStudent, b: CaseloadStudent) => number> = {
      risk: (a, b) => riskOrder[a.row.risk] - riskOrder[b.row.risk] || (a.row.nextDeadline?.days ?? 999) - (b.row.nextDeadline?.days ?? 999),
      name: (a, b) => a.name.localeCompare(b.name, locale),
      class: (a, b) => compareClasses(a.classLabel, b.classLabel) || a.name.localeCompare(b.name, locale),
      deadline: (a, b) => (a.row.nextDeadline?.days ?? 999) - (b.row.nextDeadline?.days ?? 999),
      strength: (a, b) => a.row.strength - b.row.strength,
      active: (a, b) => (b.row.daysInactive ?? 999) - (a.row.daysInactive ?? 999),
    };
    return [...list].sort(cmp[sort]);
  }, [group, filter, query, sort, locale]);
  // Only what is on screen can be changed, so a filter never hides a selected student.
  const picked = visible.filter((s) => selected.includes(s.id)).map((s) => s.id);

  const reason = (r: CaseloadRow["reasons"][number]) => t(r.key, r.vars);
  const open = students.find((s) => s.id === openId) ?? null;

  function exportCsv() {
    const blob = new Blob(["﻿" + caseloadCsv(visible, t, locale)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${["caseload", activeClass === NO_CLASS ? "" : activeClass.replace(/[^\p{L}\p{N}]/gu, "")].filter(Boolean).join("-")}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="space-y-8">
      {demo && (
        <p className="flex flex-wrap items-center gap-3 rounded-full bg-amber/20 px-5 py-4 text-sm">
          <Icon name="sparkle" className="h-5 w-5 shrink-0 text-[#8a5a00]" />
          <span className="flex-1">{t("Demo with fictional students. Nothing you do here is saved.")}</span>
        </p>
      )}

      {!demo && !school.verified && (
        <p className="rounded-full bg-amber/20 px-5 py-4 text-sm leading-[1.6]">
          {t("We check every school before students can join. Until then the student code doesn't work and no plans are visible here.")}
        </p>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-plum">{t("School dashboard")}</p>
          <h2 className="mt-1 flex flex-wrap items-center gap-3 font-serif text-[30px] font-semibold leading-tight">
            {school.name}
            {!school.verified && !demo && (
              <span className="rounded-full bg-amber/20 px-2.5 py-0.5 font-sans text-xs font-semibold text-[#8a5a00]">{t("Not yet verified")}</span>
            )}
            {school.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 font-sans text-xs font-semibold text-primary">
                <Icon name="check" className="h-3.5 w-3.5" /> {t("Verified")}
              </span>
            )}
          </h2>
          {school.city && <p className="text-muted">{school.city}</p>}
        </div>
        {codes && (
          <div className="rounded-full border border-line bg-background px-4 py-3 text-sm">
            <span className="text-muted">{t("Student code")}</span>{" "}
            <code className="ml-1 rounded-[6px] bg-sand px-2 py-1 font-mono text-base font-bold tracking-[0.15em]">{codes.join_code}</code>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Tile label={t("Students")} value={group.length} />
        <Tile label={t("At risk")} value={counts["at-risk"]} tone="text-magenta" onClick={() => { setTab("caseload"); setFilter("at-risk"); }} />
        <Tile label={t("Watch")} value={counts.watch} tone="text-[#8a5a00]" onClick={() => { setTab("caseload"); setFilter("watch"); }} />
        <Tile label={t("Deadlines in 14 days")} value={soon} tone="text-primary" onClick={() => setTab("deadlines")} />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex max-w-full overflow-x-auto rounded-full border border-line bg-background p-1 sm:w-fit" role="tablist">
          {(
            [
              ["caseload", t("Caseload")],
              ["deadlines", t("Deadlines")],
              ["school", t("School and codes")],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`flex-1 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${tab === id ? "bg-navy text-white" : "hover:text-primary"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {classes.length > 0 && (
          <Select label={t("Class")} value={activeClass} onChange={setKlass}>
            <option value={ALL_CLASSES}>{t("All classes")}</option>
            {classes.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            {unlabelled && <option value={NO_CLASS}>{t("No class yet")}</option>}
          </Select>
        )}
      </div>

      {tab === "caseload" && (
        <section className="rise-in rounded-[12px] border border-line bg-background">
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-4 sm:px-6">
            <input
              type="search"
              maxLength={100}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Search by name")}
              aria-label={t("Search by name")}
              className="h-10 min-w-[180px] flex-1 rounded-[12px] border border-control px-3 text-sm focus:border-primary focus:outline-none sm:flex-none"
            />
            <Select label={t("Status")} value={filter} onChange={(v) => setFilter(v as Risk | "all")}>
              <option value="all">{t("All statuses")}</option>
              {(["at-risk", "watch", "on-track"] as const).map((r) => (
                <option key={r} value={r}>
                  {t(riskLabels[r])}
                </option>
              ))}
            </Select>
            <Select label={t("Sort")} value={sort} onChange={(v) => setSort(v as SortKey)}>
              <option value="risk">{t("Needs attention first")}</option>
              <option value="deadline">{t("Next deadline")}</option>
              <option value="strength">{t("Least prepared first")}</option>
              <option value="active">{t("Least active first")}</option>
              <option value="class">{t("Class")}</option>
              <option value="name">{t("Name")}</option>
            </Select>
            <span className="ml-auto flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-primary">
              <button type="button" onClick={() => setPrinting("overview")} disabled={visible.length === 0} className="hover:underline disabled:opacity-40">
                {t("Print overview")}
              </button>
              <button type="button" onClick={exportCsv} disabled={visible.length === 0} className="hover:underline disabled:opacity-40">
                {t("Export CSV")}
              </button>
            </span>
          </div>
          {visible.length > 0 && (
            <ClassPicker
              classes={classes}
              count={picked.length}
              all={picked.length === visible.length}
              onAll={(on) => setSelected(on ? visible.map((s) => s.id) : [])}
              onSave={async (label) => {
                const saved = await actions.setClass(picked, label);
                if (saved) setSelected([]);
                return saved;
              }}
            />
          )}

          {students.length === 0 ? (
            <p className="p-10 text-center text-muted">{t("No students yet. Share the student code so they can join from their account page.")}</p>
          ) : visible.length === 0 ? (
            <p className="p-10 text-center text-muted">{t("No students match these filters.")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="text-xs uppercase tracking-[0.08em] text-muted">
                  <tr className="border-b border-line">
                    <th className="py-3 pl-6 pr-1">
                      <span className="sr-only">{t("Select")}</span>
                    </th>
                    <th className="px-3 py-3 font-semibold">{t("Student")}</th>
                    <th className="px-3 py-3 font-semibold">{t("Status")}</th>
                    <th className="px-3 py-3 font-semibold">{t("Prepared")}</th>
                    <th className="px-3 py-3 font-semibold">{t("Applications")}</th>
                    <th className="px-3 py-3 font-semibold">{t("Next deadline")}</th>
                    <th className="px-6 py-3 text-right font-semibold">{t("Last active")}</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => setOpenId(s.id)}
                      className="cursor-pointer border-b border-line align-top transition-colors last:border-0 hover:bg-primary/[0.04]"
                    >
                      <td className="py-4 pl-6 pr-1" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selected.includes(s.id)}
                          onChange={(e) => setSelected((list) => (e.target.checked ? [...list, s.id] : list.filter((id) => id !== s.id)))}
                          aria-label={t("Select {name}", { name: s.name })}
                          className="h-4 w-4 accent-primary"
                        />
                      </td>
                      <td className="px-3 py-4">
                        <button type="button" onClick={() => setOpenId(s.id)} className="text-left font-semibold hover:text-primary">
                          {s.name}
                        </button>
                        <p className="text-xs text-muted">
                          {[s.classLabel, s.row.grade ? t("Grade {n}", { n: s.row.grade }) : null].filter(Boolean).join(" · ")}
                        </p>
                      </td>
                      <td className="px-3 py-4">
                        <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${riskStyles[s.row.risk]}`}>{t(riskLabels[s.row.risk])}</span>
                        {s.row.reasons[0] && <p className="mt-1 max-w-[220px] text-xs text-muted">{reason(s.row.reasons[0])}</p>}
                      </td>
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-2">
                          <span className="h-1.5 w-16 overflow-hidden rounded-full bg-black/10">
                            <span className="block h-full rounded-full bg-primary" style={{ width: `${s.row.strength}%` }} />
                          </span>
                          <span className="tabular-nums text-xs">{s.row.strength}%</span>
                        </div>
                      </td>
                      <td className="px-3 py-4 tabular-nums">
                        {s.row.applications}
                        <span className="text-xs text-muted">
                          {" "}
                          · {t("{n} submitted", { n: s.row.submitted })}
                          {s.row.shortlist ? ` · ${t("{n} shortlisted", { n: s.row.shortlist })}` : ""}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        {s.row.nextDeadline ? (
                          <>
                            <span className={s.row.nextDeadline.days <= 14 ? "font-semibold text-magenta" : ""}>{formatDate(s.row.nextDeadline.date, locale)}</span>
                            <p className="max-w-[220px] truncate text-xs text-muted">{uniName(s.row.nextDeadline.university, t)}</p>
                          </>
                        ) : (
                          <span className="text-muted">{s.row.unconfirmed > 0 ? t("To confirm") : "—"}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right text-xs text-muted">
                        {s.row.daysInactive === null ? "—" : s.row.daysInactive === 0 ? t("Today") : s.row.daysInactive === 1 ? t("Yesterday") : t("{n} days ago", { n: s.row.daysInactive })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === "deadlines" && <DeadlineList students={group} onOpen={setOpenId} />}

      {tab === "school" && (
        <section className="rise-in grid gap-5 md:grid-cols-2">
          <div className="rounded-[12px] border border-line bg-background p-6">
            <p className="font-serif text-xl font-bold">{t("Invite students")}</p>
            <p className="mt-2 text-sm leading-[1.6] text-muted">
              {t("Students enter this code on their GetThatDegree account page. Joining is their choice; they see what you can see and can leave at any time.")}
            </p>
            <code className="mt-4 inline-block rounded-[12px] bg-sand px-4 py-2 font-mono text-2xl font-bold tracking-[0.2em]">{codes?.join_code ?? "DEMO2026"}</code>
            <button type="button" onClick={() => setPrinting("join")} className="mt-4 block text-sm font-semibold text-primary hover:underline">
              {t("Print a join sheet for a class")}
            </button>
          </div>
          <div className="rounded-[12px] border border-line bg-background p-6">
            <p className="font-serif text-xl font-bold">{t("Invite colleagues")}</p>
            <p className="mt-2 text-sm leading-[1.6] text-muted">
              {t("Other counsellors and class teachers join as staff with this code. Keep it private: staff can see every student's plan.")}
            </p>
            <code className="mt-4 inline-block rounded-[12px] bg-navy px-4 py-2 font-mono text-2xl font-bold tracking-[0.2em] text-white">{codes?.staff_code ?? "••••••••"}</code>
            <p className="mt-3 text-sm text-muted">{staffCount === 1 ? t("1 staff member") : t("{n} staff members", { n: staffCount })}</p>
          </div>
          {!demo && <Colleagues schoolId={school.id} onChange={actions.reload} />}
          <div className="rounded-[12px] bg-primary/[0.06] p-6 text-sm leading-[1.6] md:col-span-2">
            <p className="font-semibold">{t("What you can see")}</p>
            <p className="mt-1 text-foreground/80">
              {t("Each student's plan as they keep it in GetThatDegree: profile and grades, shortlist, applications, tasks, deadlines and drafts. Your notes are visible to staff at your school only. Students need to be 16 or over to join.")}
            </p>
          </div>
        </section>
      )}

      {printing === "overview" && (
        <ClassOverview school={school} students={visible} classLabel={activeClass === NO_CLASS ? t("No class yet") : activeClass} demo={demo} onClose={() => setPrinting(null)} />
      )}
      {printing === "join" && codes && (
        <JoinSheet school={school} code={codes.join_code} classLabel={activeClass === NO_CLASS ? "" : activeClass} demo={demo} onClose={() => setPrinting(null)} />
      )}

      {open && (
        <StudentPanel
          key={open.id}
          student={open}
          schoolId={school.id}
          actions={actions}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}

/** Puts the ticked students in a class. New students arrive without one. */
function ClassPicker({
  classes,
  count,
  all,
  onAll,
  onSave,
}: {
  classes: string[];
  count: number;
  all: boolean;
  onAll: (on: boolean) => void;
  onSave: (label: string) => Promise<boolean>;
}) {
  const t = useT();
  const [label, setLabel] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "error">("idle");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setState("saving");
        const saved = await onSave(label.trim());
        setState(saved ? "idle" : "error");
        if (saved) setLabel("");
      }}
      className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2 text-sm sm:px-6"
    >
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={all} onChange={(e) => onAll(e.target.checked)} className="h-4 w-4 accent-primary" />
        {t("Select everyone shown")}
      </label>
      {count > 0 && (
        <>
          <span className="text-muted" aria-live="polite">
            {t("{n} selected", { n: count })}
          </span>
          <label className="flex items-center gap-2">
            {t("Class")}
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={20}
              list="school-classes"
              placeholder="12б"
              className="h-9 w-24 rounded-[6px] border border-control px-2 focus:border-primary focus:outline-none"
            />
          </label>
          <datalist id="school-classes">
            {classes.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <button type="submit" disabled={!label.trim() || state === "saving"} className="font-semibold text-primary hover:underline disabled:opacity-40">
            {t("Move to this class")}
          </button>
        </>
      )}
      {state === "error" && (
        <span role="alert" className="text-magenta">
          {t("Couldn't save the class. Please try again.")}
        </span>
      )}
    </form>
  );
}

function DeadlineList({ students, onOpen }: { students: CaseloadStudent[]; onOpen: (id: string) => void }) {
  const t = useT();
  const locale = useLocale();
  const items = students
    .flatMap((s) => s.row.deadlines.filter((d) => d.days <= 90).map((d) => ({ ...d, student: s })))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (items.length === 0) return <p className="rounded-[12px] border border-dashed border-control bg-background p-10 text-center text-muted">{t("No deadlines in the next 90 days.")}</p>;
  return (
    <section className="rise-in rounded-[12px] border border-line bg-background p-2 sm:p-4">
      <ul>
        {items.map((d, i) => {
          const header = i === 0 || items[i - 1].date.slice(0, 7) !== d.date.slice(0, 7);
          return (
            <li key={`${d.student.id}-${d.programmeId}-${d.label}-${i}`}>
              {header && (
                <p className="px-4 pb-1 pt-4 text-xs font-semibold uppercase tracking-[0.12em] text-plum">
                  {new Date(`${d.date}T00:00:00`).toLocaleDateString(locale === "bg" ? "bg-BG" : "en-GB", { month: "long", year: "numeric" })}
                </p>
              )}
              <button
                type="button"
                onClick={() => onOpen(d.student.id)}
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 rounded-[18px] px-4 py-2.5 text-left text-sm hover:bg-primary/[0.04]"
              >
                <span className={`w-24 shrink-0 tabular-nums ${d.days <= 14 ? "font-semibold text-magenta" : ""}`}>{formatDate(d.date, locale)}</span>
                <span className="w-44 shrink-0 font-semibold">{d.student.name}</span>
                <span className="min-w-0 flex-1 text-foreground/80">
                  {uniName(d.university, t)} · {t(d.label)}
                </span>
                <span className="text-xs text-muted">{t("in {n} days", { n: d.days })}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Tile({ label, value, tone = "", onClick }: { label: string; value: number; tone?: string; onClick?: () => void }) {
  const body = (
    <>
      <span className="block text-sm text-muted">{label}</span>
      <span className={`mt-1 block font-serif text-[34px] font-bold leading-none ${tone}`}>{value}</span>
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className="rounded-[18px] border border-line bg-background p-5 text-left transition-transform">
      {body}
    </button>
  ) : (
    <div className="rounded-[18px] border border-line bg-background p-5">{body}</div>
  );
}

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="select h-10 max-w-full rounded-[12px] border border-control bg-background pl-3 pr-8 text-sm focus:border-primary focus:outline-none">
      {children}
    </select>
  );
}
