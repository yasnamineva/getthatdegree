"use client";

import Link from "@/components/link";
import { useState, type ReactNode } from "react";
import { DateInput, NumberInput, TextInput } from "@/components/fields";
import { inputClass, labelClass, selectClass } from "@/components/form";
import { MyCalendar } from "@/components/my-calendar";
import { Icon, IconBadge, type IconName } from "@/components/icons";
import { Button } from "@/components/ui";
import { languageTestName } from "@/lib/catalog";
import { getField } from "@/lib/fields";
import { examNames, foreignExamNames } from "@/lib/exam-names";
import { gradeEquivalents } from "@/lib/grades";
import { languageLevelsOf, languageResult, languageScoreLimit, numberLimits, shiftYears, testScoreLimit, textLimits, toNumber, validLanguageScore } from "@/lib/limits";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";
import { useToday } from "@/lib/use-today";
import type { Activity, ActivityKind, LanguageTestId, ProfileDetails, TestRecord } from "@/lib/types";
import { useT } from "@/i18n/client";

const smallInput =
  "h-10 w-full rounded-[12px] border border-control bg-background px-3 text-sm transition-colors hover:border-control focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
const smallSelect = `select ${smallInput}`;

const languageTests: LanguageTestId[] = ["ielts", "toefl", "cambridge", "pte", "duolingo", "testdaf", "dsh", "goethe", "delf-dalf", "dele", "cils", "nt2"];
const activityKinds: { id: ActivityKind; label: string }[] = [
  { id: "olympiad", label: "Olympiad / competition" },
  { id: "project", label: "Project" },
  { id: "volunteering", label: "Volunteering" },
  { id: "work", label: "Work / internship" },
  { id: "leadership", label: "Leadership" },
  { id: "award", label: "Award" },
  { id: "sport", label: "Sport" },
  { id: "arts", label: "Arts" },
  { id: "other", label: "Other" },
];
const commonSubjects = ["Mathematics", "Bulgarian language and literature", "English", "Physics", "Chemistry", "Biology", "Informatics", "History", "Geography", "Philosophy", "Art"];

const newId = () => Math.random().toString(36).slice(2, 10);

/** Share of the profile that the wizard and application checklists rely on. */
export function completeness(d: ProfileDetails, hasBasics: boolean) {
  const checks = [
    hasBasics,
    d.nationality !== undefined,
    d.school !== undefined && d.school !== "",
    d.grade !== undefined,
    d.averageGrade !== undefined,
    d.grades.length >= 3,
    d.languages.some(languageResult),
    d.activities.length >= 2,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function ProfileEditor() {
  const hydrated = useHydrated();
  const state = useStudent();
  const t = useT();
  const today = useToday() ?? "2026-01-01";
  if (!hydrated) return <div className="h-[600px] animate-pulse rounded-[18px] bg-sand" />;

  const d = state.details;
  const update = studentActions.updateDetails;
  const percent = completeness(d, state.profile !== null);
  const sections: { id: string; label: string; done: boolean }[] = [
    { id: "about", label: "About you", done: d.nationality !== undefined },
    { id: "school", label: "School and grades", done: d.averageGrade !== undefined && d.grades.length >= 3 },
    { id: "languages", label: "Language certificates", done: d.languages.some(languageResult) },
    { id: "tests", label: "Maturas and entrance exams", done: d.tests.some((x) => x.test.trim()) },
    { id: "activities", label: "Activities", done: d.activities.length >= 2 },
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
      <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
        <div className="navy-band rounded-[18px] p-6 text-white shadow-soft">
          <div className="flex items-center gap-4">
            <Ring percent={percent} />
            <div>
              <p className="font-serif text-lg font-bold">{t("Profile completed")}</p>
              <p className="text-sm text-white/70">{t("Saved on this device")}</p>
            </div>
          </div>
          <ol className="mt-6 space-y-1">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex items-center gap-3 rounded-[6px] px-2 py-1.5 text-sm transition-colors hover:bg-white/10">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${s.done ? "border-cyan bg-cyan text-ink" : "border-white/40"}`}
                  >
                    {s.done && <Icon name="check" className="h-3.5 w-3.5" />}
                  </span>
                  {t(s.label)}
                </a>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-[12px] border border-line p-5 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <Icon name="compass" className="h-4 w-4 text-primary" /> {t("Interests")}
          </p>
          {state.assessment ? (
            <p className="mt-1 text-muted">
              {state.assessment.code.join("")}: {state.assessment.fields.slice(0, 3).map((f) => t(getField(f).label)).join(", ")}
            </p>
          ) : (
            <Link href="/discover" className="mt-1 inline-block text-primary underline underline-offset-2">
              {t("Take the Discover assessment")}
            </Link>
          )}
          <p className="mt-4 flex items-center gap-2 font-semibold">
            <Icon name="globe" className="h-4 w-4 text-primary" /> {t("Destinations")}
          </p>
          {state.wizard ? (
            <p className="mt-1 text-muted">{state.wizard.countries.length ? state.wizard.countries.map((c) => t(c)).join(", ") : t("Chosen by region")}</p>
          ) : (
            <Link href="/wizard" className="mt-1 inline-block text-primary underline underline-offset-2">
              {t("Run the University Wizard")}
            </Link>
          )}
          <div className="mt-5">
            <Button href="/wizard/results" variant="solid">
              {t("See my matches")}
            </Button>
          </div>
        </div>
      </aside>

      <div className="space-y-6">
        <Section id="dates" icon="calendar" title={t("My calendar")} lead={t("The dates for your programmes, scholarships, maturas and exams, in one place.")}>
          <MyCalendar />
        </Section>

        <Section id="about" icon="user" title={t("About you")} lead={t("Optional. Citizenship can change your fees and which rules apply to you. Some countries ask your age for consent.")}>
          <div className="grid gap-4 sm:grid-cols-3">
            <label>
              <span className={labelClass}>{t("Nationality")}</span>
              <TextInput kind="words" className={inputClass} value={d.nationality ?? ""} placeholder={t("Bulgarian")} onChange={(v) => update({ nationality: v || undefined })} />
            </label>
            <label>
              <span className={labelClass}>{t("Date of birth")}</span>
              <DateInput from="1930-01-01" to={shiftYears(today, -10)} className={inputClass} value={d.birthDate} onChange={(birthDate) => update({ birthDate })} />
            </label>
            <label>
              <span className={labelClass}>{t("EU / EEA citizen?")}</span>
              <select className={selectClass} value={d.euCitizen === undefined ? "" : d.euCitizen ? "yes" : "no"} onChange={(e) => update({ euCitizen: e.target.value ? e.target.value === "yes" : undefined })}>
                <option value="">{t("Not sure / prefer not to say")}</option>
                <option value="yes">{t("Yes")}</option>
                <option value="no">{t("No")}</option>
              </select>
            </label>
          </div>
        </Section>

        <Section
          id="school"
          icon="school"
          title={t("School and grades")}
          lead={t("Optional. We compare your average and subjects with published requirements. Leave out what you don't know yet.")}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className={labelClass}>{t("School")}</span>
              <TextInput kind="mixed" maxLength={textLimits.title} className={inputClass} value={d.school ?? ""} placeholder={t("e.g. Sofia Mathematics High School")} onChange={(v) => update({ school: v || undefined })} />
            </label>
            <label>
              <span className={labelClass}>{t("School type")}</span>
              <select className={selectClass} value={d.schoolType ?? ""} onChange={(e) => update({ schoolType: (e.target.value || undefined) as ProfileDetails["schoolType"] })}>
                <option value="">{t("Choose…")}</option>
                <option value="profiled">{t("Profiled high school")}</option>
                <option value="general">{t("General high school")}</option>
                <option value="vocational">{t("Vocational school")}</option>
                <option value="ib">{t("IB school")}</option>
                <option value="foreign">{t("Foreign / international school")}</option>
              </select>
            </label>
            <label>
              <span className={labelClass}>{t("Current grade")}</span>
              <select className={selectClass} value={d.grade ?? ""} onChange={(e) => update({ grade: e.target.value ? Number(e.target.value) : undefined })}>
                <option value="">{t("Choose…")}</option>
                {[8, 9, 10, 11, 12].map((g) => (
                  <option key={g} value={g}>
                    {t("Grade {n}", { n: g })}
                  </option>
                ))}
                <option value={13}>{t("Graduated")}</option>
              </select>
            </label>
            <label>
              <span className={labelClass}>{t("Average grade (2.00–6.00)")}</span>
              <NumberInput limit={numberLimits.grade} className={inputClass} value={d.averageGrade} onChange={(averageGrade) => update({ averageGrade })} />
            </label>
          </div>
          {d.averageGrade !== undefined && d.averageGrade >= 2 && d.averageGrade <= 6 && (
            <p className="mt-4 flex items-center gap-2 rounded-[12px] bg-primary/[0.06] px-4 py-3 text-sm">
              <Icon name="chart" className="h-4 w-4 shrink-0 text-primary" />
              {t("Roughly {german} on the German scale (indicative).", { german: gradeEquivalents(d.averageGrade).german.toFixed(1) })}
            </p>
          )}
          <SubjectGrades details={d} />
        </Section>

        <Section
          id="languages"
          icon="language"
          title={t("Language certificates")}
          lead={t("Optional. We compare your scores with the minimums the universities publish. Check how long yours stays valid.")}
        >
          <LanguageList details={d} />
        </Section>

        <Section id="tests" icon="pencil" title={t("Maturas and entrance exams")} lead={t("The maturas and university entrance exams you plan, have booked or have taken. Add exams abroad too, if a programme asks for one.")}>
          <TestList details={d} />
        </Section>

        <Section
          id="activities"
          icon="medal"
          title={t("Activities and achievements")}
          lead={t("Olympiads, projects, volunteering, work. They feed your CV and motivation letters.")}
        >
          <ActivityList details={d} />
        </Section>
      </div>
    </div>
  );
}

function Ring({ percent }: { percent: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-flex h-16 w-16 shrink-0 items-center justify-center">
      <svg aria-hidden viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="var(--cyan)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - percent / 100)}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <span className="font-serif text-lg font-bold">{percent}%</span>
    </span>
  );
}

function Section({ id, icon, title, lead, children }: { id: string; icon: IconName; title: string; lead: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-32 rounded-[12px] border border-line bg-background p-6 shadow-soft sm:p-8">
      <div className="flex items-start gap-4">
        <IconBadge name={icon} />
        <div>
          <h2 className="font-serif text-2xl font-bold">{title}</h2>
          <p className="mt-1 text-sm text-muted">{lead}</p>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Empty({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <p className="flex items-center gap-3 rounded-[12px] border border-dashed border-control px-4 py-4 text-sm text-muted">
      <Icon name={icon} className="h-5 w-5 shrink-0" />
      {children}
    </p>
  );
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="rounded-[6px] px-2 text-lg leading-none text-muted hover:text-plum">
      ×
    </button>
  );
}

function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 inline-flex items-center gap-2 rounded-[12px] border border-dashed border-primary/60 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-solid hover:border-primary hover:bg-primary/[0.05]"
    >
      <span aria-hidden className="text-lg leading-none">+</span>
      {children}
    </button>
  );
}

function SubjectGrades({ details: d }: { details: ProfileDetails }) {
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState<number>();
  // A new key empties the grade field, also when it holds something unfinished.
  const [added, setAdded] = useState(0);
  const t = useT();
  const set = (grades: ProfileDetails["grades"]) => studentActions.updateDetails({ grades });
  return (
    <div className="mt-6">
      <p className={labelClass}>{t("Subject grades")}</p>
      <ul className="space-y-2">
        {d.grades.map((g, i) => (
          <li key={g.subject} className="flex items-center gap-3">
            <span className="flex-1 text-sm">{t(g.subject)}</span>
            <span className="w-24 shrink-0">
              <NumberInput
                limit={numberLimits.grade}
                aria-label={t("{subject} grade", { subject: t(g.subject) })}
                className={smallInput}
                value={g.grade}
                onChange={(n) => n !== undefined && set(d.grades.map((x, j) => (j === i ? { ...x, grade: n } : x)))}
              />
            </span>
            <RemoveButton label={t("Remove {name}", { name: t(g.subject) })} onClick={() => set(d.grades.filter((_, j) => j !== i))} />
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <TextInput kind="mixed" list="subjects" aria-label={t("Add a subject")} className={smallInput} placeholder={t("Add a subject")} value={subject} onChange={setSubject} />
        </div>
        <div className="w-24 shrink-0">
          <NumberInput key={added} limit={numberLimits.grade} aria-label={t("Grade for the new subject")} placeholder={t("Grade")} className={smallInput} value={grade} onChange={setGrade} />
        </div>
        <datalist id="subjects">
          {commonSubjects.map((s) => (
            <option key={s} value={t(s)} />
          ))}
        </datalist>
        <button
          type="button"
          disabled={grade === undefined || !/\p{L}/u.test(subject) || d.grades.some((g) => g.subject === subject.trim())}
          onClick={() => {
            if (grade === undefined) return;
            set([...d.grades, { subject: subject.trim(), grade }]);
            setSubject("");
            setGrade(undefined);
            setAdded((n) => n + 1);
          }}
          className="h-10 shrink-0 rounded-[18px] bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40"
        >
          {t("Add")}
        </button>
      </div>
    </div>
  );
}

function LanguageList({ details: d }: { details: ProfileDetails }) {
  const set = (languages: ProfileDetails["languages"]) => studentActions.updateDetails({ languages });
  const t = useT();
  const today = useToday() ?? "2026-01-01";
  return (
    <>
      {d.languages.length === 0 && <Empty icon="language">{t("No certificates yet. IELTS, TOEFL and Cambridge are the most widely accepted.")}</Empty>}
      <ul className="space-y-3">
        {d.languages.map((c, i) => {
          const patch = (p: Partial<typeof c>) => set(d.languages.map((x, j) => (j === i ? { ...x, ...p } : x)));
          const levels = languageLevelsOf(c.test);
          return (
          <li key={c.id} className="grid grid-cols-[1fr_110px_auto] items-start gap-2 sm:grid-cols-[1fr_120px_160px_auto]">
            <select
              aria-label={t("Test")}
              className={smallSelect}
              value={c.test}
              // Each test has its own scale, so a score never moves to another test.
              onChange={(e) => patch({ test: e.target.value as LanguageTestId, score: 0 })}
            >
              {languageTests.map((id) => (
                <option key={id} value={id}>
                  {languageTestName(id)}
                </option>
              ))}
            </select>
            {levels ? (
              <select aria-label={t("Level")} className={smallSelect} value={c.score || ""} onChange={(e) => patch({ score: Number(e.target.value) })}>
                <option value="">{t("Level")}</option>
                {levels.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            ) : (
              <NumberInput
                key={c.test}
                limit={languageScoreLimit(c.test)!}
                check={(n) => validLanguageScore(c.test, n)}
                aria-label={t("Score")}
                placeholder={t("Score")}
                className={smallInput}
                value={c.score || undefined}
                onChange={(n) => patch({ score: n ?? 0 })}
              />
            )}
            <div className="order-last col-span-3 sm:order-none sm:col-span-1">
              <DateInput from={shiftYears(today, -25)} to={today} aria-label={t("Test date")} className={smallInput} value={c.date} onChange={(date) => patch({ date: date ?? "" })} />
            </div>
            <RemoveButton label={t("Remove certificate")} onClick={() => set(d.languages.filter((_, j) => j !== i))} />
          </li>
          );
        })}
      </ul>
      {d.languages.length > 0 && <p className="mt-2 text-xs text-muted">{t("Each test accepts only results from its own scale. For TOEFL enter 0–120, or 1–6 if you took it after January 2026.")}</p>}
      <AddButton onClick={() => set([...d.languages, { id: newId(), test: "ielts", score: 0, date: "" }])}>{t("Add certificate")}</AddButton>
    </>
  );
}

function TestList({ details: d }: { details: ProfileDetails }) {
  const set = (tests: TestRecord[]) => studentActions.updateDetails({ tests });
  const t = useT();
  const today = useToday() ?? "2026-01-01";
  return (
    <>
      {d.tests.length === 0 && <Empty icon="pencil">{t("Nothing here yet. Start with your maturas.")}</Empty>}
      <ul className="space-y-3">
        {d.tests.map((test, i) => {
          const patch = (p: Partial<TestRecord>) => set(d.tests.map((x, j) => (j === i ? { ...x, ...p } : x)));
          return (
            <li key={test.id} className="grid grid-cols-2 items-start gap-2 sm:grid-cols-[1fr_130px_160px_100px_auto]">
              <TextInput kind="mixed" list="exams" aria-label={t("Exam")} className={smallInput} placeholder={t("e.g. Matura in Mathematics")} value={test.test} onChange={(name) => patch({ test: name })} />
              <select aria-label={t("Status")} className={smallSelect} value={test.status} onChange={(e) => patch({ status: e.target.value as TestRecord["status"] })}>
                <option value="planned">{t("Planned")}</option>
                <option value="booked">{t("Booked")}</option>
                <option value="taken">{t("Taken")}</option>
              </select>
              <DateInput
                key={test.status === "taken" ? "past" : "coming"}
                from={test.status === "taken" ? shiftYears(today, -25) : today}
                to={test.status === "taken" ? today : shiftYears(today, 3)}
                aria-label={t("Date")}
                className={smallInput}
                value={test.date}
                onChange={(date) => patch({ date })}
              />
              <NumberInput
                limit={testScoreLimit(test.test)}
                disabled={test.status !== "taken"}
                aria-label={t("Result")}
                placeholder={t("Result")}
                className={`${smallInput} disabled:bg-sand disabled:opacity-60`}
                value={test.score === undefined ? undefined : toNumber(test.score)}
                onChange={(n) => patch({ score: n?.toString() })}
              />
              <RemoveButton label={t("Remove {name}", { name: test.test || t("exam") })} onClick={() => set(d.tests.filter((_, j) => j !== i))} />
            </li>
          );
        })}
      </ul>
      <AddButton onClick={() => set([...d.tests, { id: newId(), test: "", status: "planned" }])}>{t("Add exam")}</AddButton>
      <datalist id="exams">
        {[...examNames.map((n) => t(n)), ...foreignExamNames].map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
    </>
  );
}

function ActivityList({ details: d }: { details: ProfileDetails }) {
  const set = (activities: Activity[]) => studentActions.updateDetails({ activities });
  const t = useT();
  const today = useToday() ?? "2026-01-01";
  return (
    <>
      {d.activities.length === 0 && <Empty icon="medal">{t("Add two or three things you're proud of. Small projects count too.")}</Empty>}
      <ul className="space-y-4">
        {d.activities.map((a, i) => {
          const patch = (p: Partial<Activity>) => set(d.activities.map((x, j) => (j === i ? { ...x, ...p } : x)));
          return (
            <li key={a.id} className="rounded-[18px] border border-line p-4">
              <div className="grid gap-2 sm:grid-cols-[180px_1fr_auto]">
                <select aria-label={t("Type")} className={smallSelect} value={a.kind} onChange={(e) => patch({ kind: e.target.value as ActivityKind })}>
                  {activityKinds.map((k) => (
                    <option key={k.id} value={k.id}>
                      {t(k.label)}
                    </option>
                  ))}
                </select>
                <TextInput kind="mixed" maxLength={textLimits.title} aria-label={t("Title")} className={smallInput} placeholder={t("Title, e.g. National Physics Olympiad, 2nd place")} value={a.title} onChange={(title) => patch({ title })} />
                <RemoveButton label={t("Remove {name}", { name: a.title || t("activity") })} onClick={() => set(d.activities.filter((_, j) => j !== i))} />
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                <TextInput kind="mixed" maxLength={textLimits.title} aria-label={t("Organisation")} className={smallInput} placeholder={t("Organisation")} value={a.organisation ?? ""} onChange={(v) => patch({ organisation: v || undefined })} />
                <DateInput type="month" from={shiftYears(today, -25)} to={shiftYears(today, 1)} aria-label={t("Start")} className={smallInput} value={a.start} onChange={(start) => patch({ start })} />
                <DateInput type="month" from={a.start ?? shiftYears(today, -25)} to={shiftYears(today, 5)} aria-label={t("End")} className={smallInput} value={a.end} onChange={(end) => patch({ end })} />
              </div>
              <textarea
                aria-label={t("Description")}
                rows={2}
                maxLength={textLimits.note}
                className={`${smallInput} mt-2 !h-auto py-2`}
                placeholder={t("What did you do, and what did you learn or achieve?")}
                value={a.description}
                onChange={(e) => patch({ description: e.target.value })}
              />
            </li>
          );
        })}
      </ul>
      <AddButton onClick={() => set([...d.activities, { id: newId(), kind: "project", title: "", description: "" }])}>{t("Add activity")}</AddButton>
    </>
  );
}
