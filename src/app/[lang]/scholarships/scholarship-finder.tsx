"use client";

import Link from "@/components/link";
import { useMemo, useState } from "react";
import { Chip, labelClass } from "@/components/form";
import { DeadlineText } from "@/components/scholarship-deadline";
import { MyScholarships } from "@/components/my-scholarships";
import { SaveScholarship } from "@/components/save-scholarship";
import { Notice } from "@/components/ui";
import { fields, getField } from "@/lib/fields";
import { awardText, byDeadline, deadlineOf, matchScholarships, openToBulgarians, scholarshipCountries, scholarships, scholarshipsWithPage, ukDiscounts, type Scholarship } from "@/lib/scholarships";
import { useHydrated, useStudent } from "@/lib/student-store";
import type { FieldId, StudyLevel } from "@/lib/types";
import { daysBetween } from "@/lib/format";
import { useToday } from "@/lib/use-today";
import { useLocale, useT } from "@/i18n/client";

const selectClass = "select w-full rounded-[12px] border border-control bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none";
const basisLabels = { merit: "Merit", need: "Need-based", "merit-need": "Merit and need", automatic: "Automatic" };
const kindLabels = { scholarship: "Scholarship", grant: "Grant", loan: "Loan", aid: "Financial aid" };
const SOON_DAYS = 90;

export function ScholarshipFinder() {
  const hydrated = useHydrated();
  const state = useStudent();
  const today = useToday();
  const t = useT();
  const [country, setCountry] = useState("");
  const [level, setLevel] = useState<StudyLevel | "">("");
  const [field, setField] = useState("");
  const [basis, setBasis] = useState<"merit" | "need" | "automatic" | "">("");
  const [soon, setSoon] = useState(false);
  const [mine, setMine] = useState(false);

  const matches = useMemo(() => (hydrated ? matchScholarships(state, t) : []), [hydrated, state, t]);
  const matched = matches.slice(0, 4);
  // Before the browser knows the date, the order is the same as on the server: by published deadline.
  const now = today ?? "2026-12-26";
  const filtered = scholarshipsWithPage
    .filter((s) => {
      const d = deadlineOf(s, now);
      return (
        (!country || s.countries.includes(country)) &&
        (!level || s.levels.includes(level)) &&
        (!field || s.fields === "any" || s.fields.includes(field as FieldId)) &&
        (!basis || s.basis === basis || s.basis === "merit-need") &&
        (!soon || (d.kind === "open" && daysBetween(now, d.date) <= SOON_DAYS)) &&
        (!mine || matches.some((m) => m.scholarship.id === s.id))
      );
    })
    .sort(byDeadline(now));
  const closedToUs = scholarships.filter((s) => !openToBulgarians(s));

  return (
    <div className="space-y-16">
      <MyScholarships />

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
        <p className="mt-2 text-muted">{t("The nearest deadline comes first.")}</p>
        <p className="mt-4 rounded-[18px] bg-sand px-5 py-4">
          {t("Going to the UK?")}{" "}
          <Link href="/scholarships/uk-eu-discounts" className="font-semibold text-primary underline underline-offset-2">{t("Compare {n} universities with lower fees for EU students", { n: ukDiscounts.length })}</Link>
        </p>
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
              {(["merit", "need", "automatic"] as const).map((b) => (
                <Chip key={b} selected={basis === b} onClick={() => setBasis(basis === b ? "" : b)}>
                  {t(basisLabels[b])}
                </Chip>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip selected={soon} onClick={() => setSoon(!soon)}>
            {t("Deadline in the next {n} days", { n: SOON_DAYS })}
          </Chip>
          {matches.length > 0 && (
            <Chip selected={mine} onClick={() => setMine(!mine)}>
              {t("Fits my profile")}
            </Chip>
          )}
        </div>
        {filtered.length === 0 ? (
          <p className="mt-8 rounded-[18px] border border-dashed border-control p-8 text-center text-muted">{t("Nothing matches these filters. Try removing one.")}</p>
        ) : (
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {filtered.map((s) => (
              <ScholarshipCard key={s.id} s={s} />
            ))}
          </ul>
        )}
        <div className="mt-8">
          <Notice>
            {t("Eligibility rules, amounts and deadlines change every year. Every listing links to its official source: always confirm there before applying.")}
          </Notice>
        </div>
      </section>

      <section aria-labelledby="not-open">
        <h2 id="not-open" className="font-serif text-2xl font-semibold">{t("Not open to Bulgarian citizens")}</h2>
        <p className="mt-2 max-w-2xl text-muted">{t("These often come up in searches, but they are only for students from outside the EU. Bulgarians usually pay the lower EU fee instead.")}</p>
        <ul className="mt-5 divide-y divide-line border-y border-line">
          {closedToUs.map((s) => (
            <li key={s.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
              <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold hover:text-primary">{t(s.name)} ↗</a>
              <span className="text-sm text-muted">{s.countries.map((c) => t(c)).join(", ")}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ScholarshipCard({ s, reasons }: { s: Scholarship; reasons?: string[] }) {
  const t = useT();
  const locale = useLocale();
  const amount = awardText(s, t, locale);
  return (
    <li className="flex flex-col rounded-[18px] border border-line p-5">
      <p className="text-sm font-semibold text-plum">
        {s.countries.slice(0, 3).map((c) => t(c)).join(", ")}
        {s.countries.length > 3 && ` +${s.countries.length - 3}`} · {t(kindLabels[s.kind])} · {t(basisLabels[s.basis])}
      </p>
      <h3 className="mt-2 font-serif text-xl font-bold leading-snug">
        <Link href={`/scholarships/${s.id}`} className="hover:text-primary">{t(s.name)}</Link>
      </h3>
      <p className="mt-2 text-sm leading-[1.6]">{t(s.who!)}</p>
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
      <dl className="grid gap-x-4 gap-y-2 border-t border-line pt-3 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="text-muted">{t("You get")}</dt>
        <dd className="font-semibold">{amount ?? t(s.covers!)}</dd>
        <dt className="text-muted">{t("Deadline")}</dt>
        <dd className="font-semibold"><DeadlineText scholarship={s} /></dd>
        <dt className="text-muted">{t("For")}</dt>
        <dd>
          {s.levels.map((l) => (l === "bachelor" ? t("bachelor") : t("master"))).join(", ")} · {s.fields === "any" ? t("Any field") : s.fields.map((f) => t(getField(f).label)).join(", ")}
        </dd>
      </dl>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <SaveScholarship id={s.id} compact />
        <Link href={`/scholarships/${s.id}`} className="text-sm font-semibold text-primary underline underline-offset-2">
          {t("Conditions and documents")}
        </Link>
      </div>
    </li>
  );
}
