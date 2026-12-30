"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Photo } from "@/components/photo";
import { Icon } from "@/components/icons";
import Link from "@/components/link";
import { ShortlistButton } from "@/components/shortlist-button";
import { VerificationBadge } from "@/components/ui";
import { useLocale, useT } from "@/i18n/client";
import { money, tuitionText } from "@/lib/budget";
import { getProgramme, getUniversity, programmes } from "@/lib/catalog";
import { getField } from "@/lib/fields";
import {
  activeCount,
  countryCounts,
  feeCaps,
  feeRange,
  findProgrammes,
  groupByUniversity,
  nextApplicationDate,
  noFilters,
  readFilters,
  sorts,
  starts,
  subjectCounts,
  writeFilters,
  yearsOf,
  type Filters,
  type Fit,
  type Sort,
  type StartFilter,
  type UniversityGroup,
} from "@/lib/finder";
import { formatDate, formatYears } from "@/lib/format";
import { assessProgramme, teachingLanguage } from "@/lib/matching";
import { getSubject, subjects, subjectsOf } from "@/lib/subjects";
import { useHydrated, useStudent } from "@/lib/student-store";
import type { FieldId, Programme } from "@/lib/types";
import { useToday } from "@/lib/use-today";
import { FitTag } from "../wizard/results/fit";

const PAGE = 20;
const MAX_COMPARE = 4;

const sortLabels: Record<Sort, string> = {
  popular: "Most popular",
  fit: "Best match for you",
  fee: "Lowest fee",
  deadline: "Nearest deadline",
  name: "Name, A to Z",
};

const startLabels: Record<Exclude<StartFilter, "">, string> = {
  autumn: "Autumn (August to October)",
  aug: "August",
  sep: "September",
  oct: "October",
  spring: "February or March",
};

const lengths = [...new Set(programmes.map(yearsOf))].filter((n) => n !== null).sort((a, b) => a - b);
/** Subjects that occur in a field, wherever they are at home: data science is in both computing and mathematics. */
const inField = (field: string) => new Set(programmes.filter((p) => p.fieldId === field).flatMap(subjectsOf));

const selectClass = "select w-full rounded-[12px] border border-control bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none";
const languages = [...new Set(programmes.flatMap((p) => p.language.split(" / ")))].sort();

type Props = { countries: string[]; fields: { id: FieldId; label: string }[] };

export function Finder({ countries, fields }: Props) {
  const student = useStudent();
  const hydrated = useHydrated();
  const today = useToday();
  const t = useT();
  const locale = useLocale();
  const pathname = usePathname();
  const params = useSearchParams();
  const filters = useMemo(() => readFilters(params), [params]);

  // Typing stays in local state and reaches the URL after a short pause.
  const [query, setQuery] = useState(filters.q);
  const [written, setWritten] = useState(filters.q);
  const [seen, setSeen] = useState(filters.q);
  if (filters.q !== seen) {
    setSeen(filters.q);
    // The URL changed from outside, e.g. the back button.
    if (filters.q !== written) {
      setWritten(filters.q);
      setQuery(filters.q);
    }
  }
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [compare, setCompare] = useState<string[]>([]);

  function apply(change: Partial<Filters>) {
    const next = { ...filters, q: query, ...change };
    setWritten(next.q.trim());
    if (change.q !== undefined) setQuery(change.q);
    setShown(PAGE);
    const search = writeFilters(next);
    window.history.replaceState(null, "", search ? `${pathname}?${search}` : pathname);
  }

  useEffect(() => {
    if (query.trim() === written) return;
    const timer = setTimeout(() => {
      setWritten(query.trim());
      setShown(PAGE);
      const search = writeFilters({ ...filters, q: query });
      window.history.replaceState(null, "", search ? `${pathname}?${search}` : pathname);
    }, 200);
    return () => clearTimeout(timer);
  }, [query, written, filters, pathname]);

  const euCitizen = student.details.euCitizen ?? true;
  const personal = hydrated && student.wizard !== null;
  const fits = useMemo(() => {
    if (!personal || !today) return undefined;
    return new Map<string, Fit>(
      programmes.map((p) => {
        const m = assessProgramme(p, { answers: student.wizard, details: student.details, assessment: student.assessment, today });
        return [p.id, { fit: m.fit, score: m.score }];
      }),
    );
  }, [personal, today, student.wizard, student.details, student.assessment]);

  const { found, counts, perSubject } = useMemo(() => {
    const ctx = { today, euCitizen, shortlist: student.shortlist, t, fits };
    const live = { ...filters, q: query };
    return { found: findProgrammes(programmes, live, ctx), counts: countryCounts(programmes, live, ctx), perSubject: subjectCounts(programmes, live, ctx) };
  }, [filters, query, today, euCitizen, student.shortlist, t, fits]);
  const groups = useMemo(() => groupByUniversity(found.results), [found]);

  const sortedCountries = useMemo(() => [...countries].sort((a, b) => t(a).localeCompare(t(b), locale)), [countries, t, locale]);
  const subjectGroups = useMemo(() => {
    const options = (list: typeof subjects) =>
      list.map((s): [string, string] => [s.id, t(s.label)]).sort((a, b) => a[1].localeCompare(b[1], locale)).map(([id, name]): [string, string] => [id, `${name} (${perSubject.get(id) ?? 0})`]);
    if (filters.field) {
      const here = inField(filters.field);
      return [{ label: "", options: options(subjects.filter((s) => here.has(s.id))) }];
    }
    return fields.map((f) => ({ label: t(f.label), options: options(subjects.filter((s) => s.fieldId === f.id)) }));
  }, [fields, filters.field, perSubject, t, locale]);
  const yearsLabel = (n: number) => t("{n} years", { n: formatYears(n, locale) });
  const byUniversity = filters.view === "universities";
  const total = byUniversity ? groups.length : found.results.length;
  const active = activeCount({ ...filters, q: query });
  const eur = (n: number) => money(n, "EUR", locale);
  const feeLabel = (cap: number) => (cap === 0 ? t("No tuition fee") : t("Up to {amount} a year", { amount: eur(cap) }));

  const chips: { label: string; clear: Partial<Filters> }[] = [
    ...(query.trim() ? [{ label: `“${query.trim()}”`, clear: { q: "" } }] : []),
    ...filters.countries.map((c) => ({ label: t(c), clear: { countries: filters.countries.filter((x) => x !== c) } })),
    ...(filters.field ? [{ label: t(fields.find((f) => f.id === filters.field)?.label ?? filters.field), clear: { field: "" } }] : []),
    ...(filters.subject ? [{ label: t(getSubject(filters.subject)!.label), clear: { subject: "" } }] : []),
    ...(filters.level ? [{ label: filters.level === "master" ? t("Master") : t("Bachelor"), clear: { level: "" } }] : []),
    ...(filters.language ? [{ label: t(filters.language), clear: { language: "" } }] : []),
    ...(filters.maxFee !== null ? [{ label: feeLabel(filters.maxFee), clear: { maxFee: null } }] : []),
    ...(filters.maxYears !== null ? [{ label: t("Up to {n} years", { n: filters.maxYears }), clear: { maxYears: null } }] : []),
    ...(filters.years !== null ? [{ label: yearsLabel(filters.years), clear: { years: null } }] : []),
    ...(filters.start ? [{ label: t("Starts in {when}", { when: t(startLabels[filters.start]).toLocaleLowerCase(locale) }), clear: { start: "" as const } }] : []),
    ...(filters.deadline ? [{ label: filters.deadline === "open" ? t("Deadline still ahead") : t("At least 30 days left"), clear: { deadline: "" as const } }] : []),
    ...(filters.sourced ? [{ label: t("Only with official information"), clear: { sourced: false } }] : []),
    ...(filters.shortlisted ? [{ label: t("Only my shortlist"), clear: { shortlisted: false } }] : []),
  ];

  const toggleCompare = (id: string) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < MAX_COMPARE ? [...c, id] : c));

  return (
    <div>
      <div className="relative z-10 -mt-2 md:-mt-8 rounded-[12px] bg-background p-4 shadow-soft md:p-6">
        <label className="relative block">
          <span className="sr-only">{t("Search")}</span>
          <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M16.5 16.5L21 21" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            maxLength={100}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Programme, university, city")}
            className="w-full rounded-[12px] border border-control bg-background py-4 pl-12 pr-5 text-base focus:border-primary focus:outline-none"
          />
        </label>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={t("Show")} className="inline-flex rounded-[12px] bg-sand p-1">
            {(["universities", "programmes"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={filters.view === v}
                onClick={() => apply({ view: v })}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${filters.view === v ? "bg-primary text-white" : "hover:text-primary"}`}
              >
                {v === "programmes" ? t("Programmes") : t("Universities")}
              </button>
            ))}
          </div>
          <label className="flex min-w-0 items-center gap-2 text-sm">
            <span className="shrink-0 font-semibold text-muted">{t("Sort by")}</span>
            <select value={filters.sort} onChange={(e) => apply({ sort: e.target.value as Sort })} className={`${selectClass} min-w-0`}>
              {sorts.map((s) => (
                <option key={s} value={s}>{t(sortLabels[s])}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="finder-filters"
            onClick={() => setOpen(!open)}
            className="flex w-full items-center justify-between rounded-full border border-line bg-background px-4 py-3 font-semibold lg:hidden"
          >
            {active ? t("Filters ({n})", { n: active }) : t("Filters")}
            <span aria-hidden>{open ? "−" : "+"}</span>
          </button>
          <div id="finder-filters" className={`${open ? "" : "hidden"} mt-3 space-y-5 rounded-[18px] border border-line bg-background p-5 lg:sticky lg:top-24 lg:mt-0 lg:block lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto`}>
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-muted">{t("Country")}</legend>
              <div className="-mx-1 max-h-[230px] space-y-0.5 overflow-y-auto px-1">
                {sortedCountries.map((c) => {
                  const checked = filters.countries.includes(c);
                  const n = counts.get(c) ?? 0;
                  return (
                    <label key={c} className={`flex items-center gap-2 py-1 text-sm ${n === 0 && !checked ? "text-muted" : ""}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => apply({ countries: checked ? filters.countries.filter((x) => x !== c) : [...filters.countries, c] })}
                        className="h-4 w-4 shrink-0 accent-primary"
                      />
                      <span className="min-w-0 flex-1">{t(c)}</span>
                      <span className="text-xs text-muted">{n}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <Select label={t("Field")} value={filters.field} onChange={(field) => apply({ field, subject: field && filters.subject && !inField(field).has(filters.subject) ? "" : filters.subject })} any={t("All")} options={fields.map((f) => [f.id, t(f.label)])} />
            <Select label={t("Subject")} value={filters.subject} onChange={(subject) => apply({ subject })} any={t("All")} groups={subjectGroups} />
            <Select label={t("Level")} value={filters.level} onChange={(level) => apply({ level })} any={t("All")} options={[["bachelor", t("Bachelor")], ["master", t("Master")]]} />
            <Select label={t("Teaching language")} value={filters.language} onChange={(language) => apply({ language })} any={t("All")} options={languages.map((l) => [l, t(l)])} />
            <Select
              label={euCitizen ? t("Yearly fee for EU citizens") : t("Yearly fee")}
              value={filters.maxFee === null ? "" : String(filters.maxFee)}
              onChange={(v) => apply({ maxFee: v === "" ? null : Number(v) })}
              any={t("Any")}
              options={feeCaps.map((c) => [String(c), feeLabel(c)])}
            />
            <Select
              label={t("Length")}
              value={filters.years !== null ? `=${filters.years}` : filters.maxYears !== null ? String(filters.maxYears) : ""}
              onChange={(v) => apply(v.startsWith("=") ? { years: Number(v.slice(1)), maxYears: null } : { years: null, maxYears: v === "" ? null : Number(v) })}
              any={t("Any")}
              groups={[
                { label: t("At most"), options: [2, 3, 4, 5].map((n) => [String(n), t("Up to {n} years", { n })]) },
                { label: t("Exactly"), options: lengths.map((n) => [`=${n}`, yearsLabel(n)]) },
              ]}
            />
            <Select
              label={t("Start of studies")}
              value={filters.start}
              onChange={(v) => apply({ start: v as StartFilter })}
              any={t("Any")}
              options={starts.map((s) => [s, t(startLabels[s])])}
            />
            <Select
              label={t("Application deadline")}
              value={filters.deadline}
              onChange={(v) => apply({ deadline: v as Filters["deadline"] })}
              any={t("Any")}
              options={[["open", t("Deadline still ahead")], ["month", t("At least 30 days left")]]}
            />
            <div className="space-y-2.5 border-t border-line pt-4">
              {programmes.some((p) => !p.record) && <Check checked={filters.sourced} onChange={(sourced) => apply({ sourced })}>{t("Only with official information")}</Check>}
              <Check checked={filters.shortlisted} onChange={(shortlisted) => apply({ shortlisted })}>{t("Only my shortlist ({n})", { n: byUniversity ? new Set(student.shortlist.map((id) => getProgramme(id)?.universityId).filter(Boolean)).size : student.shortlist.length })}</Check>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-2 font-serif text-xl font-bold" aria-live="polite">
              {byUniversity
                ? total === 1 ? t("1 university") : t("{n} universities", { n: total })
                : total === 1 ? t("1 programme") : t("{n} programmes", { n: total })}
            </p>
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                aria-label={t("Remove filter: {name}", { name: c.label })}
                onClick={() => apply(c.clear)}
                className="inline-flex items-center gap-1.5 rounded-full border border-control bg-background px-3 py-1 text-sm hover:border-primary hover:text-primary"
              >
                {c.label} <span aria-hidden>×</span>
              </button>
            ))}
            {active > 0 && (
              <button type="button" onClick={() => apply({ ...noFilters, view: filters.view, sort: filters.sort })} className="px-1 py-1 text-sm font-semibold text-primary underline underline-offset-2">
                {t("Clear all")}
              </button>
            )}
          </div>

          {filters.sort === "popular" && total > 1 && (
            <p className="mt-3 text-sm text-muted">
              {t("By interest from Bulgaria. Popular doesn't mean better.")}{" "}
              <Link href="/independence#order" className="font-semibold text-primary underline underline-offset-2">{t("How we order the list")}</Link>
            </p>
          )}
          {filters.sort === "fit" && hydrated && !personal && (
            <p className="mt-4 rounded-[12px] border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
              {t("To sort by match, we need to know what you're looking for.")}{" "}
              <Link href="/wizard" className="font-semibold text-primary underline underline-offset-2">{t("Answer a few questions")}</Link>
            </p>
          )}
          {(found.unconfirmed > 0 || filters.unknown) && (
            <p className="mt-4 rounded-[12px] border border-amber/60 bg-amber/10 px-4 py-3 text-sm">
              {filters.unknown
                ? t("The list includes programmes where we haven't confirmed the fee, length, start or deadline you filter by.")
                : byUniversity && found.unconfirmedUniversities > 0
                  ? found.unconfirmedUniversities === 1
                    ? t("1 more university might match, but we haven't confirmed the fee, length, start or deadline of its programmes.")
                    : t("{n} more universities might match, but we haven't confirmed the fee, length, start or deadline of their programmes.", { n: found.unconfirmedUniversities })
                : found.unconfirmed === 1
                  ? t("1 more programme might match, but we haven't confirmed its fee, length, start or deadline.")
                  : t("{n} more programmes might match, but we haven't confirmed their fee, length, start or deadline.", { n: found.unconfirmed })}{" "}
              <button type="button" onClick={() => apply({ unknown: !filters.unknown })} className="font-semibold text-primary underline underline-offset-2">
                {filters.unknown ? t("Hide them") : t("Show them too")}
              </button>
            </p>
          )}

          {total === 0 ? (
            <div className="mt-5 rounded-[12px] border border-dashed border-control bg-background p-8 text-center md:p-12">
              <p className="font-serif text-xl font-bold">{t("Nothing matches all of these filters")}</p>
              <p className="mt-2 text-muted">{t("Remove one of them, or let us suggest programmes from your answers.")}</p>
              <Link href="/wizard" className="mt-5 inline-flex rounded-[12px] bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover">{t("Find programmes for me")}</Link>
            </div>
          ) : (
            <ul className={byUniversity ? "mt-5 grid gap-5 sm:grid-cols-2" : "mt-5 space-y-5"}>
              {byUniversity
                ? groups.slice(0, shown).map((g) => <UniversityCard key={g.university.id} group={g} euCitizen={euCitizen} today={today} />)
                : found.results.slice(0, shown).map((p) => (
                    <ProgrammeCard
                      key={p.id}
                      programme={p}
                      fit={fits?.get(p.id)}
                      euCitizen={euCitizen}
                      today={today}
                      comparing={compare.includes(p.id)}
                      full={compare.length >= MAX_COMPARE}
                      onCompare={() => toggleCompare(p.id)}
                    />
                  ))}
            </ul>
          )}
          {total > shown && (
            <div className="mt-6 text-center">
              <button type="button" onClick={() => setShown(shown + PAGE)} className="rounded-[12px] border border-control bg-background px-6 py-3 text-sm font-semibold hover:border-primary hover:text-primary">
                {t("Show {n} more", { n: Math.min(PAGE, total - shown) })}
              </button>
              <p className="mt-2 text-xs text-muted">{t("Showing {shown} of {total}", { shown, total })}</p>
            </div>
          )}
        </div>
      </div>

      {compare.length > 0 && (
        <div className="sticky bottom-4 z-30 mr-16 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-navy px-4 py-3 text-white shadow-lg sm:mr-0 md:max-w-[640px]">
          <p className="min-w-0 text-sm">
            <span className="font-semibold">{t("{n} of {max} chosen to compare", { n: compare.length, max: MAX_COMPARE })}</span>
            <span className="hidden truncate text-white/75 sm:block">{compare.map((id) => uniName(getUniversity(getProgramme(id)!.universityId).name, t)).join(", ")}</span>
          </p>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setCompare([])} className="text-sm font-semibold underline underline-offset-2">{t("Clear")}</button>
            {compare.length > 1 ? (
              <Link href={`/compare?ids=${compare.join(",")}`} className="rounded-[18px] bg-cyan px-4 py-2 text-sm font-semibold text-ink">{t("Compare")}</Link>
            ) : (
              <span className="text-sm text-white/75">{t("Choose one more")}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

type OptionGroup = { label: string; options: [string, string][] };

function Select({ label, value, onChange, any, options, groups = [] }: { label: string; value: string; onChange: (value: string) => void; any: string; options?: [string, string][]; groups?: OptionGroup[] }) {
  const list = (items: [string, string][]) => items.map(([id, name]) => <option key={id} value={id}>{name}</option>);
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        <option value="">{any}</option>
        {options && list(options)}
        {groups.map((g) => (g.label ? <optgroup key={g.label} label={g.label}>{list(g.options)}</optgroup> : list(g.options)))}
      </select>
    </label>
  );
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex items-start gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-primary" />
      {children}
    </label>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-plum">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold leading-snug">{children}</dd>
    </div>
  );
}

type CardProps = { programme: Programme; fit?: Fit; euCitizen: boolean; today: string | null; comparing: boolean; full: boolean; onCompare: () => void };

function ProgrammeCard({ programme: p, fit, euCitizen, today, comparing, full, onCompare }: CardProps) {
  const t = useT();
  const locale = useLocale();
  const u = getUniversity(p.universityId);
  const next = nextApplicationDate(p, today);
  const years = yearsOf(p);
  return (
    <li className="group overflow-hidden rounded-[18px] border border-line bg-background transition-shadow hover:shadow-soft sm:grid sm:grid-cols-[210px_minmax(0,1fr)]">
      <Photo id={u.id} sizes="(min-width: 640px) 230px, 100vw" className="zoom h-40 sm:h-full" />
      <div className="p-5 md:p-6">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-plum">{t(u.country)}</span>
        <span className="text-muted">· {t(getField(p.fieldId).label)}</span>
        <VerificationBadge status={p.status} />
        {fit && <FitTag fit={fit.fit} />}
      </div>
      <h3 className="mt-2 font-serif text-xl font-bold leading-snug">
        <Link href={`/programmes/${p.id}`} className="hover:text-primary">{programmeName(p, t)}</Link>
      </h3>
      <p className="mt-1 text-sm text-muted">
        <Link href={`/universities/${u.id}`} className="underline-offset-2 hover:text-primary hover:underline">{uniName(u.name, t)}</Link> · {t(u.city)}
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-line pt-4 lg:grid-cols-4">
        <Fact label={t("Tuition")}>{tuitionText(p, t, locale, euCitizen)}</Fact>
        <Fact label={t("Nearest deadline")}>
          {next ? formatDate(next, locale) : today && p.deadlines.some((d) => d.kind === "application") ? t("Dates we found have passed") : t("Not verified yet")}
        </Fact>
        <Fact label={t("Language")}>{teachingLanguage(p, t)}</Fact>
        <Fact label={t("Length")}>{years === null ? t("Not verified yet") : t("{n} years", { n: formatYears(years, locale) })}</Fact>
      </dl>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link href={`/programmes/${p.id}`} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover">{t("See details")}</Link>
        <ShortlistButton programmeId={p.id} compact />
        <label className={`flex items-center gap-2 text-sm font-semibold ${full && !comparing ? "text-muted" : ""}`}>
          <input type="checkbox" checked={comparing} disabled={full && !comparing} onChange={onCompare} aria-label={t("Compare {name}", { name: `${programmeName(p, t)}, ${uniName(u.name, t)}` })} className="h-4 w-4 accent-primary" />
          {t("Compare")}
        </label>
      </div>
      </div>
    </li>
  );
}

function UniversityCard({ group: { university: u, programmes: list }, euCitizen, today }: { group: UniversityGroup; euCitizen: boolean; today: string | null }) {
  const t = useT();
  const locale = useLocale();
  const range = feeRange(list, euCitizen);
  const next = list.map((p) => nextApplicationDate(p, today)).filter((d) => d !== undefined).sort()[0];
  const amount = (n: number) => money(n, "EUR", locale);
  const sourced = list.filter((p) => p.record).length;
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-[18px] border border-line bg-background transition-shadow hover:shadow-soft">
      <Photo id={u.id} className="zoom h-52" />
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <Icon name="city" className="h-4 w-4 shrink-0" /> {t(u.city)}, {t(u.country)}
        </p>
        <h3 className="mt-1.5 font-serif text-xl font-bold leading-snug">
          <Link href={`/universities/${u.id}`} className="group-hover:text-primary after:absolute after:inset-0">{uniName(u.name, t)}</Link>
        </h3>
        <ul className="relative z-10 mt-3 space-y-1.5">
          {list.map((p) => (
            <li key={p.id} className="flex gap-2 text-sm">
              <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <Link href={`/programmes/${p.id}`} className="min-w-0 hover:text-primary hover:underline">{programmeName(p, t)}</Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-5">
          <dl className="grid grid-cols-2 gap-x-4 border-t border-line pt-4">
            <Fact label={t("Yearly tuition")}>
              {!range ? t("Not verified yet") : range[1] === 0 ? t("No tuition fee") : range[0] === range[1] ? amount(range[0]) : t("{from} to {to}", { from: amount(range[0]), to: amount(range[1]) })}
            </Fact>
            <Fact label={t("Nearest deadline")}>{next ? formatDate(next, locale) : t("None confirmed")}</Fact>
          </dl>
          <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
            <Icon name={sourced ? "check" : "alert"} className="h-4 w-4 shrink-0" />
            {sourced ? t("With information from official pages") : t("We haven't checked the official pages yet")}
          </p>
        </div>
      </div>
    </li>
  );
}
