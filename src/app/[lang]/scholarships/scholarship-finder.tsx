"use client";

import Link from "@/components/link";
import { useMemo, useState } from "react";
import { Chip, labelClass } from "@/components/form";
import { Notice, VerificationBadge } from "@/components/ui";
import { fields, getField } from "@/lib/fields";
import { matchScholarships, scholarshipCountries, scholarships, type Scholarship } from "@/lib/scholarships";
import { useHydrated, useStudent } from "@/lib/student-store";
import type { FieldId, StudyLevel } from "@/lib/types";
import { useT } from "@/i18n/client";

const selectClass = "select w-full rounded-[12px] border border-control bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none";
const basisLabels = { merit: "Merit", need: "Need-based", "merit-need": "Merit and need" };

export function ScholarshipFinder() {
  const hydrated = useHydrated();
  const state = useStudent();
  const t = useT();
  const [country, setCountry] = useState("");
  const [level, setLevel] = useState<StudyLevel | "">("");
  const [field, setField] = useState("");
  const [basis, setBasis] = useState<Scholarship["basis"] | "">("");

  const matched = useMemo(() => (hydrated ? matchScholarships(state, t).slice(0, 4) : []), [hydrated, state, t]);
  const filtered = scholarships.filter(
    (s) =>
      (!country || s.countries.includes(country)) &&
      (!level || s.levels.includes(level)) &&
      (!field || s.fields === "any" || s.fields.includes(field as FieldId)) &&
      (!basis || s.basis === basis),
  );

  return (
    <div className="space-y-16">
      <section aria-labelledby="matched">
        <h2 id="matched" className="font-serif text-3xl font-semibold">
          {t("Matched for you")}
        </h2>
        {!hydrated ? (
          <div className="mt-6 h-40 animate-pulse rounded-[18px] bg-sand" />
        ) : matched.length === 0 ? (
          <p className="mt-4 text-muted">
            {t("Complete the")}{" "}
            <Link href="/wizard" className="text-primary underline underline-offset-2">
              {t("University Wizard")}
            </Link>{" "}
            {t("or shortlist programmes and we'll match scholarships to your destinations, level and field.")}
          </p>
        ) : (
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {matched.map((m) => (
              <ScholarshipCard key={m.scholarship.id} s={m.scholarship} reasons={m.reasons} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="all">
        <h2 id="all" className="font-serif text-3xl font-semibold">
          {t("All scholarships ({n})", { n: filtered.length })}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label>
            <span className={labelClass}>{t("Destination")}</span>
            <select className={selectClass} value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="">{t("All")}</option>
              {scholarshipCountries.map((c) => (
                <option key={c} value={c}>
                  {t(c)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className={labelClass}>{t("Field")}</span>
            <select className={selectClass} value={field} onChange={(e) => setField(e.target.value)}>
              <option value="">{t("All")}</option>
              {fields.map((f) => (
                <option key={f.id} value={f.id}>
                  {t(f.label)}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend className={labelClass}>{t("Level")}</legend>
            <div className="flex gap-2">
              {(["bachelor", "master"] as const).map((l) => (
                <Chip key={l} selected={level === l} onClick={() => setLevel(level === l ? "" : l)}>
                  {l === "bachelor" ? t("Bachelor") : t("Master")}
                </Chip>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className={labelClass}>{t("Basis")}</legend>
            <div className="flex flex-wrap gap-2">
              {(["merit", "need"] as const).map((b) => (
                <Chip key={b} selected={basis === b} onClick={() => setBasis(basis === b ? "" : b)}>
                  {t(basisLabels[b])}
                </Chip>
              ))}
            </div>
          </fieldset>
        </div>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {filtered.map((s) => (
            <ScholarshipCard key={s.id} s={s} />
          ))}
        </ul>
        <div className="mt-8">
          <Notice>
            {t("Eligibility rules, amounts and deadlines change every year. Every listing links to its official source: always confirm there before applying.")}
          </Notice>
        </div>
      </section>
    </div>
  );
}

function ScholarshipCard({ s, reasons }: { s: Scholarship; reasons?: string[] }) {
  const t = useT();
  return (
    <li className="flex flex-col rounded-[18px] border border-line p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-plum">
          {t(s.provider)} · {t(basisLabels[s.basis])}
        </p>
        <VerificationBadge status={s.status} />
      </div>
      <h3 className="mt-2 font-serif text-xl font-bold">{t(s.name)}</h3>
      <p className="mt-2 text-sm">{t(s.coverage)}</p>
      <p className="mt-2 text-sm text-muted">{t(s.eligibility)}</p>
      {reasons && reasons.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm">
          {reasons.slice(0, 3).map((r) => (
            <li key={r} className="flex gap-2">
              <span aria-hidden className="text-primary">✓</span>
              {r}
            </li>
          ))}
        </ul>
      )}
      <div className="min-h-4 flex-1" />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-sm">
        <span>
          {s.countries.map((c) => t(c)).join(", ")} · {s.levels.map((l) => (l === "bachelor" ? t("bachelor") : t("master"))).join(" / ")} ·{" "}
          {s.fields === "any" ? t("Any field") : s.fields.map((f) => t(getField(f).label)).join(", ")}
        </span>
        <span className="font-semibold">{t("Deadline: {month}", { month: t(s.deadline) })}</span>
      </div>
      <a href={s.url} target="_blank" rel="noreferrer" className="mt-3 text-sm font-semibold text-primary underline underline-offset-2">
        {t("Official page")}
      </a>
    </li>
  );
}
