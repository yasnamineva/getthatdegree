"use client";

import Link from "@/components/link";
import { useState, type ReactNode } from "react";
import { ChoiceCard, inputClass, labelClass, PrimaryButton } from "@/components/form";
import { TextInput } from "@/components/fields";
import { Icon } from "@/components/icons";
import { ArrowIcon } from "@/components/ui";
import { useLocale, useT } from "@/i18n/client";
import { useAuth } from "@/lib/auth";
import { languageTestName } from "@/lib/catalog";
import { languageResult, textLimits } from "@/lib/limits";
import { studentActions, useHydrated, useStudent, type StudentState } from "@/lib/student-store";
import type { Activity, ActivityKind } from "@/lib/types";

type Template = "classic" | "modern";
type CvLang = "bg" | "en";

/**
 * Words printed on the CV sheet itself. They follow the CV language toggle,
 * not the interface language, so a Bulgarian student can export an English CV.
 */
const sheet = {
  en: {
    education: "Education",
    awards: "Achievements and awards",
    projects: "Projects",
    experience: "Experience",
    sportArts: "Sport and arts",
    languagesTests: "Languages and tests",
    languagesTestsShort: "Languages & tests",
    skillsInterests: "Skills and interests",
    skills: "Skills",
    interests: "Interests",
    contact: "Contact",
    addContact: "Add contact details",
    strongest: "Strongest subjects",
    average: "Average",
    present: "present",
    yourName: "Your Name",
    contactPlaceholder: "email · phone · city",
    secondary: "Secondary school",
    graduating: (y: number) => `Graduating ${y}`,
    inGrade: (g: number) => `Currently in grade ${g}`,
    schoolTypes: { profiled: "Profiled high school", general: "High school", vocational: "Vocational school", ib: "IB school", foreign: "International school" },
    intl: "en-GB",
  },
  bg: {
    education: "Образование",
    awards: "Постижения и награди",
    projects: "Проекти",
    experience: "Опит",
    sportArts: "Спорт и изкуства",
    languagesTests: "Езици и изпити",
    languagesTestsShort: "Езици и изпити",
    skillsInterests: "Умения и интереси",
    skills: "Умения",
    interests: "Интереси",
    contact: "Контакт",
    addContact: "Добави контакти",
    strongest: "Най-силни предмети",
    average: "Среден успех",
    present: "досега",
    yourName: "Твоето име",
    contactPlaceholder: "имейл · телефон · град",
    secondary: "Средно училище",
    graduating: (y: number) => `Завършване ${y}`,
    inGrade: (g: number) => `В момента в ${g}. клас`,
    schoolTypes: { profiled: "Профилирана гимназия", general: "Средно училище", vocational: "Професионална гимназия", ib: "IB училище", foreign: "Международно училище" },
    intl: "bg-BG",
  },
};
type Sheet = (typeof sheet)[CvLang];

const groups: { key: "awards" | "projects" | "experience" | "sportArts"; kinds: ActivityKind[] }[] = [
  { key: "awards", kinds: ["olympiad", "award"] },
  { key: "projects", kinds: ["project"] },
  { key: "experience", kinds: ["work", "volunteering", "leadership"] },
  { key: "sportArts", kinds: ["sport", "arts", "other"] },
];

const month = (ym: string | undefined, L: Sheet) =>
  ym ? new Date(`${ym}-01T00:00:00`).toLocaleString(L.intl, { month: L.intl === "bg-BG" ? "long" : "short", year: "numeric" }) : "";
const span = (a: Activity, L: Sheet) => [month(a.start, L), a.end ? month(a.end, L) : a.start ? L.present : ""].filter(Boolean).join(" – ");

export function CvBuilder() {
  const hydrated = useHydrated();
  const saved = useStudent();
  const { user } = useAuth();
  // Sign-up no longer asks for an email, so the CV uses the account's.
  const state = saved.profile && !saved.profile.email && user?.email ? { ...saved, profile: { ...saved.profile, email: user.email } } : saved;
  const t = useT();
  const locale = useLocale();
  const [template, setTemplate] = useState<Template>("classic");
  const [cvLang, setCvLang] = useState<CvLang>(locale === "bg" ? "bg" : "en");
  if (!hydrated) return <div className="h-[700px] animate-pulse rounded-full bg-white/60" />;

  const d = state.details;
  const update = studentActions.updateDetails;
  const missing = [
    !state.profile?.name && t("your name (add it to your profile)"),
    !d.school && t("your school"),
    d.activities.length === 0 && t("activities"),
    d.languages.length === 0 && t("language certificates"),
  ].filter(Boolean) as string[];

  return (
    <div className="grid gap-10 xl:grid-cols-[340px_1fr]">
      <div className="space-y-6">
        <Link href="/studio" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-primary">
          <ArrowIcon className="h-4 w-4 rotate-180" /> {t("Writing Studio")}
        </Link>
        <fieldset>
          <legend className={labelClass}>{t("Template")}</legend>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <ChoiceCard icon="book" selected={template === "classic"} onClick={() => setTemplate("classic")} title={t("Classic")} text={t("Europass-style. Safe for any university in Europe.")} />
            <ChoiceCard icon="sparkle" selected={template === "modern"} onClick={() => setTemplate("modern")} title={t("Modern")} text={t("Two columns with a navy sidebar. Good for creative programmes.")} />
          </div>
        </fieldset>
        <fieldset>
          <legend className={labelClass}>{t("CV language")}</legend>
          <div className="inline-flex rounded-full border border-line bg-background p-1">
            {(["bg", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={cvLang === l}
                onClick={() => setCvLang(l)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${cvLang === l ? "bg-navy text-white" : "hover:text-primary"}`}
              >
                {l === "bg" ? "Български" : "English"}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">{t("Changes the headings on the CV. Write your own text in the same language.")}</p>
        </fieldset>
        <div className="space-y-4 rounded-[18px] border border-line bg-background p-5">
          <p className="font-serif text-lg font-bold">{t("CV details")}</p>
          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className={labelClass}>{t("Phone")}</span>
              <TextInput kind="phone" maxLength={textLimits.phone} autoComplete="tel" className={inputClass} value={d.phone ?? ""} onChange={(v) => update({ phone: v || undefined })} />
            </label>
            <label>
              <span className={labelClass}>{t("City")}</span>
              <TextInput kind="words" className={inputClass} value={d.city ?? ""} placeholder={t("Sofia")} onChange={(v) => update({ city: v || undefined })} />
            </label>
          </div>
          <label className="block">
            <span className={labelClass}>{t("Short profile (2–3 sentences)")}</span>
            <textarea
              rows={4}
              maxLength={textLimits.note}
              className={`${inputClass} !h-auto py-3 text-sm leading-[1.6]`}
              value={d.cvSummary ?? ""}
              placeholder={t("Who you are, what you want to study and one thing that proves it.")}
              onChange={(e) => update({ cvSummary: e.target.value || undefined })}
            />
          </label>
          <label className="block">
            <span className={labelClass}>{t("Skills (comma separated)")}</span>
            <input
              className={inputClass}
              maxLength={textLimits.line}
              value={(d.skills ?? []).join(", ")}
              placeholder={t("Python, public speaking, Photoshop")}
              onChange={(e) => update({ skills: e.target.value.split(",").map((s) => s.trimStart()).filter((s, i, a) => s || i === a.length - 1) })}
            />
          </label>
          <label className="block">
            <span className={labelClass}>{t("Interests")}</span>
            <input maxLength={textLimits.line} className={inputClass} value={d.hobbies ?? ""} placeholder={t("Chess, hiking, jazz piano")} onChange={(e) => update({ hobbies: e.target.value || undefined })} />
          </label>
        </div>
        {missing.length > 0 && (
          <p className="flex gap-3 rounded-[18px] bg-primary/[0.06] p-4 text-sm">
            <Icon name="sparkle" className="h-5 w-5 shrink-0 text-primary" />
            <span>
              {t("Your CV gets stronger with {items}.", { items: missing.join(", ") })}{" "}
              <Link href={state.profile ? "/profile" : "/signup"} className="font-semibold text-primary underline underline-offset-2">
                {t("Complete your profile")}
              </Link>
            </span>
          </p>
        )}
        <PrimaryButton type="button" onClick={() => window.print()}>
          {t("Download as PDF")}
        </PrimaryButton>
        <p className="text-xs text-muted">{t('Opens your browser\'s print dialog: choose "Save as PDF".')}</p>
      </div>

      <div className="min-w-0 overflow-x-auto pb-4">
        <div className="print-area mx-auto w-[794px] min-h-[1123px] bg-white text-[13px] leading-[1.5] text-[#1a1a1a] shadow-[0_2px_24px_rgba(43,45,74,0.18)]">
          {template === "classic" ? <Classic state={state} L={sheet[cvLang]} /> : <Modern state={state} L={sheet[cvLang]} />}
        </div>
      </div>
    </div>
  );
}

function cvData(state: StudentState, L: Sheet) {
  const d = state.details;
  const name = state.profile?.name || L.yourName;
  const contact = [state.profile?.email, d.phone, d.city].filter(Boolean) as string[];
  const education = d.school
    ? {
        school: d.school,
        type: d.schoolType ? L.schoolTypes[d.schoolType] : L.secondary,
        years: d.graduationYear ? L.graduating(d.graduationYear) : d.grade && d.grade <= 12 ? L.inGrade(d.grade) : "",
        average: d.averageGrade ? `${d.averageGrade.toFixed(2)} / 6.00` : "",
        subjects: [...d.grades].sort((a, b) => b.grade - a.grade).slice(0, 6),
      }
    : null;
  const languages = d.languages.map((l) => `${[languageTestName(l.test), languageResult(l)].filter(Boolean).join(": ")}${l.date ? ` (${new Date(l.date).getFullYear()})` : ""}`);
  const tests = d.tests.filter((t) => t.status === "taken" && t.score).map((t) => `${t.test}: ${t.score}`);
  const sections = groups
    .map((g) => ({ title: L[g.key], items: d.activities.filter((a) => g.kinds.includes(a.kind) && a.title) }))
    .filter((g) => g.items.length > 0);
  const skills = (d.skills ?? []).map((s) => s.trim()).filter(Boolean);
  return { d, name, contact, education, languages, tests, sections, skills };
}

function Classic({ state, L }: { state: StudentState; L: Sheet }) {
  const cv = cvData(state, L);
  return (
    <div className="px-[56px] py-[52px]">
      <header className="border-b-2 border-[#1d4e89] pb-4">
        <h1 className="font-serif text-[30px] font-semibold leading-tight">{cv.name}</h1>
        <p className="mt-1 text-[12px] text-[#555]">{cv.contact.join("  ·  ") || L.contactPlaceholder}</p>
      </header>
      {cv.d.cvSummary && <p className="mt-5 text-[13.5px]">{cv.d.cvSummary}</p>}
      {cv.education && (
        <ClassicSection title={L.education}>
          <Row
            left={cv.education.years}
            title={cv.education.school}
            sub={[cv.education.type, cv.education.average && `${L.average} ${cv.education.average}`].filter(Boolean).join(" · ")}
          >
            {cv.education.subjects.length > 0 && (
              <p className="text-[12px] text-[#555]">
                {L.strongest}: {cv.education.subjects.map((g) => `${g.subject} (${g.grade})`).join(", ")}
              </p>
            )}
          </Row>
        </ClassicSection>
      )}
      {cv.sections.map((s) => (
        <ClassicSection key={s.title} title={s.title}>
          {s.items.map((a) => (
            <Row key={a.id} left={span(a, L)} title={a.title} sub={a.organisation}>
              {a.description && <p>{a.description}</p>}
            </Row>
          ))}
        </ClassicSection>
      ))}
      {(cv.languages.length > 0 || cv.tests.length > 0) && (
        <ClassicSection title={L.languagesTests}>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
            {[...cv.languages, ...cv.tests].map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </ClassicSection>
      )}
      {(cv.skills.length > 0 || cv.d.hobbies) && (
        <ClassicSection title={L.skillsInterests}>
          {cv.skills.length > 0 && <p>{cv.skills.join(" · ")}</p>}
          {cv.d.hobbies && (
            <p className="mt-1 text-[#555]">
              {L.interests}: {cv.d.hobbies}
            </p>
          )}
        </ClassicSection>
      )}
    </div>
  );
}

function ClassicSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1d4e89]">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({ left, title, sub, children }: { left?: string; title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-4">
      <span className="text-[12px] text-[#666]">{left}</span>
      <div>
        <p className="font-semibold">{title}</p>
        {sub && <p className="text-[12px] text-[#555]">{sub}</p>}
        {children && <div className="mt-1">{children}</div>}
      </div>
    </div>
  );
}

function Modern({ state, L }: { state: StudentState; L: Sheet }) {
  const cv = cvData(state, L);
  return (
    <div className="grid min-h-[1123px] grid-cols-[250px_1fr]">
      <aside className="bg-[#1d4e89] px-7 py-[52px] text-white" style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}>
        <h1 className="font-serif text-[26px] font-semibold leading-tight">{cv.name}</h1>
        <div className="mt-2 h-[3px] w-10 bg-[#f5b85c]" />
        <ModernSide title={L.contact}>
          {cv.contact.length ? cv.contact.map((c) => <p key={c} className="break-words">{c}</p>) : <p className="opacity-60">{L.addContact}</p>}
        </ModernSide>
        {(cv.languages.length > 0 || cv.tests.length > 0) && (
          <ModernSide title={L.languagesTestsShort}>
            {[...cv.languages, ...cv.tests].map((l) => (
              <p key={l}>{l}</p>
            ))}
          </ModernSide>
        )}
        {cv.skills.length > 0 && (
          <ModernSide title={L.skills}>
            <div className="flex flex-wrap gap-1.5">
              {cv.skills.map((s) => (
                <span key={s} className="rounded-full border border-white/30 px-2 py-0.5 text-[11.5px]">
                  {s}
                </span>
              ))}
            </div>
          </ModernSide>
        )}
        {cv.d.hobbies && <ModernSide title={L.interests}>{cv.d.hobbies}</ModernSide>}
      </aside>
      <div className="px-9 py-[52px]">
        {cv.d.cvSummary && <p className="text-[14px] leading-[1.6]">{cv.d.cvSummary}</p>}
        {cv.education && (
          <ModernSection title={L.education}>
            <p className="font-semibold">{cv.education.school}</p>
            <p className="text-[12px] text-[#555]">{[cv.education.type, cv.education.years, cv.education.average && `${L.average} ${cv.education.average}`].filter(Boolean).join(" · ")}</p>
            {cv.education.subjects.length > 0 && (
              <p className="mt-1 text-[12px]">
                {L.strongest}: {cv.education.subjects.map((g) => g.subject).join(", ")}
              </p>
            )}
          </ModernSection>
        )}
        {cv.sections.map((s) => (
          <ModernSection key={s.title} title={s.title}>
            <div className="space-y-3">
              {s.items.map((a) => (
                <div key={a.id}>
                  <div className="flex justify-between gap-4">
                    <p className="font-semibold">{a.title}</p>
                    <span className="shrink-0 text-[11.5px] text-[#666]">{span(a, L)}</span>
                  </div>
                  {a.organisation && <p className="text-[12px] text-[#c8402a]">{a.organisation}</p>}
                  {a.description && <p className="mt-0.5">{a.description}</p>}
                </div>
              ))}
            </div>
          </ModernSection>
        ))}
      </div>
    </div>
  );
}

function ModernSide({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 text-[12.5px]">
      <h2 className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#f5b85c]">{title}</h2>
      <div className="space-y-1">{children}</div>
    </section>
  );
}

function ModernSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-7">
      <h2 className="mb-3 flex items-center gap-3 font-serif text-[17px] font-bold text-[#1d4e89]">
        {title}
        <span className="h-px flex-1 bg-[#1d4e89]/25" />
      </h2>
      {children}
    </section>
  );
}
