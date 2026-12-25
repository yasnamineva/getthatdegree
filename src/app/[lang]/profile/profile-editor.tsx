"use client";

import Link from "@/components/link";
import { useState, type ReactNode } from "react";
import { inputClass, labelClass, selectClass } from "@/components/form";
import { Icon, IconBadge, type IconName } from "@/components/icons";
import { Button } from "@/components/ui";
import { languageTestName } from "@/lib/catalog";
import { getField } from "@/lib/fields";
import { gradeEquivalents } from "@/lib/grades";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";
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
    d.languages.length > 0,
    d.activities.length >= 2,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function ProfileEditor() {
  const hydrated = useHydrated();
  const state = useStudent();
  const t = useT();
  if (!hydrated) return <div className="h-[600px] animate-pulse rounded-[18px] bg-sand" />;

  const d = state.details;
  const update = studentActions.updateDetails;
  const percent = completeness(d, state.profile !== null);
  const sections: { id: string; label: string; done: boolean }[] = [
    { id: "about", label: "About you", done: d.nationality !== undefined },
    { id: "school", label: "School and grades", done: d.averageGrade !== undefined && d.grades.length >= 3 },
    { id: "languages", label: "Language certificates", done: d.languages.length > 0 },
    { id: "tests", label: "Admission tests", done: d.tests.length > 0 },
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
        <Section id="about" icon="user" title={t("About you")} lead={t("Optional. Citizenship can change your fees and which rules apply to you. Some countries ask your age for consent.")}>
          <div className="grid gap-4 sm:grid-cols-3">
            <label>
              <span className={labelClass}>{t("Nationality")}</span>
              <input className={inputClass} value={d.nationality ?? ""} placeholder={t("Bulgarian")} onChange={(e) => update({ nationality: e.target.value || undefined })} />
            </label>
            <label>
              <span className={labelClass}>{t("Date of birth")}</span>
              <input type="date" className={inputClass} value={d.birthDate ?? ""} onChange={(e) => update({ birthDate: e.target.value || undefined })} />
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
              <input className={inputClass} value={d.school ?? ""} placeholder={t("e.g. Sofia Mathematics High School")} onChange={(e) => update({ school: e.target.value || undefined })} />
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
              <input
                type="number"
                min={2}
                max={6}
                step={0.01}
                className={inputClass}
                value={d.averageGrade ?? ""}
                onChange={(e) => update({ averageGrade: e.target.value === "" ? undefined : Number(e.target.value) })}
              />
            </label>
          </div>
          {d.averageGrade !== undefined && d.averageGrade >= 2 && d.averageGrade <= 6 && (
            <p className="mt-4 flex items-center gap-2 rounded-[12px] bg-primary/[0.06] px-4 py-3 text-sm">
              <Icon name="chart" className="h-4 w-4 shrink-0 text-primary" />
              {t("Roughly {german} in Germany and a {gpa} US GPA (indicative).", {
                german: gradeEquivalents(d.averageGrade).german.toFixed(1),
                gpa: gradeEquivalents(d.averageGrade).usGpa.toFixed(1),
              })}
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

        <Section id="tests" icon="pencil" title={t("Admission tests")} lead={t("SAT, UCAT, LNAT, TOLC, entrance exams: planned, booked or taken.")}>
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
  const [grade, setGrade] = useState("");
  const gradeOk = grade !== "" && Number(grade) >= 2 && Number(grade) <= 6;
  const t = useT();
  const set = (grades: ProfileDetails["grades"]) => studentActions.updateDetails({ grades });
  return (
    <div className="mt-6">
      <p className={labelClass}>{t("Subject grades")}</p>
      <ul className="space-y-2">
        {d.grades.map((g, i) => (
          <li key={g.subject} className="flex items-center gap-3">
            <span className="flex-1 text-sm">{t(g.subject)}</span>
            <input
              type="number"
              min={2}
              max={6}
              step={0.01}
              aria-label={t("{subject} grade", { subject: t(g.subject) })}
              className={`${smallInput} w-24`}
              value={g.grade}
              onChange={(e) => set(d.grades.map((x, j) => (j === i ? { ...x, grade: Number(e.target.value) } : x)))}
            />
            <RemoveButton label={t("Remove {name}", { name: t(g.subject) })} onClick={() => set(d.grades.filter((_, j) => j !== i))} />
          </li>
        ))}
      </ul>
      <div className="mt-3 flex gap-2">
        <input
          list="subjects"
          className={smallInput}
          placeholder={t("Add a subject")}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
        <input type="number" min={2} max={6} step={0.01} aria-label={t("Grade for the new subject")} placeholder={t("Grade")} className={`${smallInput} !w-24 shrink-0`} value={grade} onChange={(e) => setGrade(e.target.value)} />
        <datalist id="subjects">
          {commonSubjects.map((s) => (
            <option key={s} value={t(s)} />
          ))}
        </datalist>
        <button
          type="button"
          disabled={!gradeOk || !subject.trim() || d.grades.some((g) => g.subject === subject.trim())}
          onClick={() => {
            set([...d.grades, { subject: subject.trim(), grade: Number(grade) }]);
            setSubject("");
            setGrade("");
          }}
          className="shrink-0 rounded-[18px] bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40"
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
  return (
    <>
      {d.languages.length === 0 && <Empty icon="language">{t("No certificates yet. IELTS, TOEFL and Cambridge are the most widely accepted.")}</Empty>}
      <ul className="space-y-3">
        {d.languages.map((c, i) => (
          <li key={c.id} className="grid grid-cols-[1fr_80px_auto] items-center gap-2 sm:grid-cols-[1fr_90px_150px_auto]">
            <select
              aria-label={t("Test")}
              className={smallSelect}
              value={c.test}
              onChange={(e) => set(d.languages.map((x, j) => (j === i ? { ...x, test: e.target.value as LanguageTestId } : x)))}
            >
              {languageTests.map((id) => (
                <option key={id} value={id}>
                  {languageTestName(id)}
                </option>
              ))}
            </select>
            <input
              type="number"
              step={0.5}
              aria-label={t("Score")}
              className={smallInput}
              value={c.score || ""}
              onChange={(e) => set(d.languages.map((x, j) => (j === i ? { ...x, score: Number(e.target.value) } : x)))}
            />
            <input
              type="date"
              aria-label={t("Test date")}
              className={`${smallInput} order-last col-span-3 sm:order-none sm:col-span-1`}
              value={c.date}
              onChange={(e) => set(d.languages.map((x, j) => (j === i ? { ...x, date: e.target.value } : x)))}
            />
            <RemoveButton label={t("Remove certificate")} onClick={() => set(d.languages.filter((_, j) => j !== i))} />
          </li>
        ))}
      </ul>
      {d.languages.length > 0 && <p className="mt-2 text-xs text-muted">{t("Score: IELTS band (e.g. 7), TOEFL iBT total (e.g. 100), Cambridge scale (e.g. 185).")}</p>}
      <AddButton onClick={() => set([...d.languages, { id: newId(), test: "ielts", score: 0, date: "" }])}>{t("Add certificate")}</AddButton>
    </>
  );
}

function TestList({ details: d }: { details: ProfileDetails }) {
  const set = (tests: TestRecord[]) => studentActions.updateDetails({ tests });
  const t = useT();
  return (
    <>
      {d.tests.length === 0 && <Empty icon="pencil">{t("Nothing planned yet. Your matches show which tests your shortlist needs.")}</Empty>}
      <ul className="space-y-3">
        {d.tests.map((test, i) => {
          const patch = (p: Partial<TestRecord>) => set(d.tests.map((x, j) => (j === i ? { ...x, ...p } : x)));
          return (
            <li key={test.id} className="grid grid-cols-2 items-center gap-2 sm:grid-cols-[1fr_130px_150px_90px_auto]">
              <input aria-label={t("Test name")} className={smallInput} placeholder={t("e.g. SAT")} value={test.test} onChange={(e) => patch({ test: e.target.value })} />
              <select aria-label={t("Status")} className={smallSelect} value={test.status} onChange={(e) => patch({ status: e.target.value as TestRecord["status"] })}>
                <option value="planned">{t("Planned")}</option>
                <option value="booked">{t("Booked")}</option>
                <option value="taken">{t("Taken")}</option>
              </select>
              <input type="date" aria-label={t("Date")} className={smallInput} value={test.date ?? ""} onChange={(e) => patch({ date: e.target.value || undefined })} />
              <input aria-label={t("Score")} className={smallInput} placeholder={t("Score")} value={test.score ?? ""} onChange={(e) => patch({ score: e.target.value || undefined })} />
              <RemoveButton label={t("Remove {name}", { name: test.test || t("test") })} onClick={() => set(d.tests.filter((_, j) => j !== i))} />
            </li>
          );
        })}
      </ul>
      <AddButton onClick={() => set([...d.tests, { id: newId(), test: "", status: "planned" }])}>{t("Add test")}</AddButton>
    </>
  );
}

function ActivityList({ details: d }: { details: ProfileDetails }) {
  const set = (activities: Activity[]) => studentActions.updateDetails({ activities });
  const t = useT();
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
                <input
                  aria-label={t("Title")}
                  className={smallInput}
                  placeholder={t("Title, e.g. National Physics Olympiad, 2nd place")} value={a.title} onChange={(e) => patch({ title: e.target.value })} />
                <RemoveButton label={t("Remove {name}", { name: a.title || t("activity") })} onClick={() => set(d.activities.filter((_, j) => j !== i))} />
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                <input aria-label={t("Organisation")} className={smallInput} placeholder={t("Organisation")} value={a.organisation ?? ""} onChange={(e) => patch({ organisation: e.target.value || undefined })} />
                <input type="month" aria-label={t("Start")} className={smallInput} value={a.start ?? ""} onChange={(e) => patch({ start: e.target.value || undefined })} />
                <input type="month" aria-label={t("End")} className={smallInput} value={a.end ?? ""} onChange={(e) => patch({ end: e.target.value || undefined })} />
              </div>
              <textarea
                aria-label={t("Description")}
                rows={2}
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
