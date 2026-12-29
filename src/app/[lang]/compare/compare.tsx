"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import Link from "@/components/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { Button, VerificationBadge } from "@/components/ui";
import { degree, estimate, money, perYear, tuitionText, roundEstimate } from "@/lib/budget";
import { getProgramme, getUniversity, programmes } from "@/lib/catalog";
import type { RequirementRecord } from "@/lib/evidence";
import { getField } from "@/lib/fields";
import { yearsOf } from "@/lib/finder";
import { formatDate, formatYears } from "@/lib/format";
import { assessProgramme, teachingLanguage } from "@/lib/matching";
import { routeFor } from "@/lib/routes";
import { useHydrated, useStudent } from "@/lib/student-store";
import type { Programme } from "@/lib/types";
import { useToday } from "@/lib/use-today";
import { useLocale, useT } from "@/i18n/client";
import { FitTag } from "../wizard/results/fit";

const MAX = 4;

type Row = {
  label: string;
  /** Index of the best column, highlighted. */
  best?: number;
  cells: ReactNode[];
};

export function Compare() {
  const hydrated = useHydrated();
  const state = useStudent();
  const today = useToday();
  const pool = [...new Set([...state.applications.map((a) => a.programmeId), ...state.shortlist])].filter((id) => getProgramme(id));
  // The finder links here with the programmes to compare: /compare?ids=a,b
  const asked = useSearchParams().get("ids");
  const [picked, setPicked] = useState<string[] | null>(() => (asked ? [...new Set(asked.split(","))].filter((id) => getProgramme(id)).slice(0, MAX) : null));
  const t = useT();
  const locale = useLocale();
  const eur = (n: number) => money(Math.round(n), "EUR", locale);

  if (!hydrated || !today) return <div className="h-[600px] animate-pulse rounded-[18px] bg-white/60" />;

  const ids = (picked ?? pool.slice(0, MAX)).filter((id) => getProgramme(id));
  const selected = ids.map((id) => getProgramme(id)!) as Programme[];
  const euCitizen = state.details.euCitizen ?? true;
  const facts = selected.map((p) => {
    const m = assessProgramme(p, { answers: state.wizard, details: state.details, assessment: state.assessment, today, t, locale });
    const e = estimate({ kind: "programme", id: p.id }, euCitizen)!;
    return { p, u: m.university, m, living: e.livingYear, yearly: perYear(e), total: degree(e), tuition: e.tuitionYear, max: e.tuitionIsMaximum };
  });
  /** Marks the lowest value, but only when every value is known: an unknown or income-based fee could be lower. */
  const lowest = (values: (number | null)[]) => {
    const known = values.filter((v) => v !== null);
    return values.length > 1 && known.length === values.length && new Set(known).size > 1 ? values.indexOf(Math.min(...known)) : undefined;
  };
  const requirements = (p: Programme, types: RequirementRecord["type"][]) => {
    const list = (p.record?.requirements ?? []).filter((r) => types.includes(r.type) && r.mandatory !== "optional");
    if (list.length === 0) return <span className="text-muted">{t("Not verified yet")}</span>;
    return (
      <ul className="space-y-2">
        {list.map((r) => (
          <li key={r.id}>
            {t(r.summary)}
            {r.mandatory === "conditional" && <span className="block text-xs text-muted">{t("Only in some cases")}</span>}
            {r.status !== "sourced" && <span className="block text-xs font-semibold">{r.status === "conflicting" ? t("Official pages disagree") : t("Not verified yet")}</span>}
          </li>
        ))}
      </ul>
    );
  };

  const rows: Row[] = [
    {
      label: t("Fit"),
      cells: facts.map((f) => <FitTag key={f.p.id} fit={f.m.fit} />),
    },
    { label: t("Academic requirements"), cells: facts.map((f) => requirements(f.p, ["academic", "subject", "admission_test", "selection"])) },
    {
      label: t("Language"),
      cells: facts.map((f) => (
        <div key={f.p.id} className="space-y-2">
          <p className="font-semibold">{t("Taught in {language}", { language: teachingLanguage(f.p, t, locale) })}</p>
          {requirements(f.p, ["language"])}
        </div>
      )),
    },
    {
      label: euCitizen ? t("Tuition (EU)") : t("Tuition (non-EU)"),
      best: lowest(facts.map((f) => (f.max ? null : f.tuition))),
      cells: facts.map((f) => tuitionText(f.p, t, locale, euCitizen)),
    },
    {
      label: t("Deadline"),
      cells: facts.map((f) => (
        <span key={f.p.id}>
          {f.m.deadline.text}
          {f.m.deadline.checkedAt && <span className="block text-xs text-muted">{t("Checked {date}", { date: formatDate(f.m.deadline.checkedAt, locale) })}</span>}
        </span>
      )),
    },
    {
      label: t("Main caveat"),
      cells: facts.map((f) => f.m.concerns[0] ?? f.m.missing.student[0]?.text ?? f.m.missing.source[0] ?? t("The university makes the final decision.")),
    },
    {
      label: t("Living costs"),
      best: lowest(facts.map((f) => f.living)),
      cells: facts.map((f) => t("about {amount} per year", { amount: eur(f.living) })),
    },
    {
      label: t("Whole degree"),
      best: lowest(facts.map((f) => (f.max ? null : f.total))),
      cells: facts.map((f) =>
        f.total === null || f.yearly === null ? (
          <span key={f.p.id} className="text-muted">{t("Can't add up without a verified fee")}</span>
        ) : (
          <span key={f.p.id}>
            <span className="font-serif text-xl font-bold">{f.max ? t("up to {amount}", { amount: eur(roundEstimate(f.total)) }) : `≈ ${eur(roundEstimate(f.total))}`}</span>
            <span className="block text-xs text-muted">{t("{amount} a year", { amount: eur(f.yearly) })}</span>
          </span>
        ),
      ),
    },
    { label: t("Location"), cells: facts.map((f) => `${t(f.u.city)}, ${t(f.u.country)}`) },
    { label: t("Field"), cells: facts.map((f) => t(getField(f.p.fieldId).label)) },
    { label: t("Length"), cells: facts.map((f) => { const n = yearsOf(f.p); return n === null ? t("Not verified yet") : t("{n} years", { n: formatYears(n, locale) }); }) },
    { label: t("How to apply"), cells: facts.map((f) => f.p.record?.applicationPortal?.name ?? t(routeFor(f.p, f.u.country).name)) },
    {
      label: t("Official source"),
      cells: facts.map((f) => (
        <div key={f.p.id} className="space-y-2">
          <VerificationBadge status={f.p.status} />
          <a href={f.m.links.admissions ?? f.m.links.programme} target="_blank" rel="noreferrer" className="block font-semibold text-primary underline underline-offset-2">
            {f.m.links.admissions ? t("Admissions page") : t("Official site")}
          </a>
          {f.p.lastVerified && <p className="text-xs text-muted">{t("Checked {date}", { date: formatDate(f.p.lastVerified, locale) })}</p>}
        </div>
      )),
    },
  ];

  const available = (pool.length ? pool : programmes.map((p) => p.id)).filter((id) => !ids.includes(id));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        {ids.map((id) => {
          const p = getProgramme(id)!;
          return (
            <span key={id} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-background py-1 pl-3 pr-1.5 text-sm">
              {uniName(getUniversity(p.universityId).name, t)}
              <button
                type="button"
                aria-label={t("Remove {name}", { name: programmeName(p, t) })}
                onClick={() => setPicked(ids.filter((x) => x !== id))}
                className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-black/10"
              >
                ×
              </button>
            </span>
          );
        })}
        {ids.length < MAX && (
          <select
            aria-label={t("Add a programme")}
            value=""
            onChange={(e) => e.target.value && setPicked([...ids, e.target.value])}
            className="select h-9 rounded-full border border-dashed border-primary/60 bg-background pl-4 text-sm text-primary"
          >
            <option value="">+ {pool.length ? t("Add a programme from your shortlist") : t("Add a programme")}</option>
            {available.map((id) => {
              const p = getProgramme(id)!;
              return (
                <option key={id} value={id}>
                  {uniName(getUniversity(p.universityId).name, t)} · {programmeName(p, t)}
                </option>
              );
            })}
          </select>
        )}
      </div>

      {selected.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-control bg-background p-10 text-center">
          <Icon name="bookmark" className="mx-auto h-8 w-8 text-primary" />
          <h2 className="mt-4 font-serif text-2xl font-bold">{t("Shortlist a few programmes first")}</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">{t("Or add any programme from the menu above to start comparing.")}</p>
          <div className="mt-6">
            <Button href="/wizard" variant="solid">
              {t("Find programmes")}
            </Button>
          </div>
        </div>
      ) : (
        <div tabIndex={0} role="region" aria-label={t("Programme comparison")} className="overflow-x-auto rounded-[12px] border border-line bg-background shadow-soft">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="align-top">
                <th scope="col" className="sticky left-0 z-10 w-[112px] bg-background p-3 text-xs font-semibold text-muted sm:w-[170px] sm:p-5">
                  {t("Programme")}
                </th>
                {facts.map((f) => (
                  <th key={f.p.id} scope="col" className="min-w-[200px] border-l border-line p-4 font-semibold sm:p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-plum">{uniName(f.u.name, t)}</p>
                    <Link href={`/programmes/${f.p.id}`} className="mt-1 block font-serif text-lg font-bold leading-snug hover:text-primary-hover">
                      {programmeName(f.p, t)}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-line align-top">
                  <th scope="row" className="sticky left-0 z-10 bg-background p-3 text-xs font-semibold text-muted sm:p-5">
                    {r.label}
                  </th>
                  {r.cells.map((c, i) => (
                    <td key={i} className={`border-l border-line p-4 sm:p-5 ${r.best === i ? "bg-[#1b6cb0]/[0.07]" : ""}`}>
                      {c}
                      {r.best === i && (
                        <span className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#1b6cb0]">
                          <Icon name="check" className="h-3.5 w-3.5" /> {t("Lowest")}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-sm text-muted">{t("Living costs are our city estimates for a careful student. Everything here is a preliminary comparison, not an admissions decision.")}</p>
    </div>
  );
}
