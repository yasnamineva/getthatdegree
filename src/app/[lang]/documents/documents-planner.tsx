"use client";

import { uniName } from "@/lib/university-name";
import Link from "@/components/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { selectClass } from "@/components/form";
import { Button, VerificationBadge } from "@/components/ui";
import { getUniversity } from "@/lib/catalog";
import { countryRules, documentNeeds, documentStatusLabels, documentTypes, formLabels, isDocumentReady, type DocumentForm } from "@/lib/documents";
import { documentStatuses, type DocumentStatus } from "@/lib/student-state";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";
import { necessityLabels } from "@/lib/tasks";
import { useT } from "@/i18n/client";

const formOrder: DocumentForm[] = ["scan", "certified-copy", "translation", "sworn-translation", "apostille", "recognition"];

export function DocumentsPlanner() {
  const hydrated = useHydrated();
  const state = useStudent();
  const t = useT();
  const [country, setCountry] = useState("Netherlands");
  if (!hydrated) return <div className="h-[520px] animate-pulse rounded-[18px] bg-white/60" />;

  const { programmes, needs } = documentNeeds(state);
  const ready = needs.filter((n) => isDocumentReady(state.documentStatus[n.id])).length;
  const rules = countryRules.find((r) => r.country === country)!;

  return (
    <div className="space-y-16">
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-[28px] font-semibold">{t("Your document checklist")}</h2>
            <p className="mt-2 max-w-2xl text-muted">
              {programmes.length === 1
                ? t("From 1 programme on your shortlist and applications. Set where each document is.")
                : t("From {n} programmes on your shortlist and applications. Set where each document is.", { n: programmes.length })}
            </p>
          </div>
          {needs.length > 0 && (
            <p className="font-serif text-2xl font-bold">
              {ready}/{needs.length} <span className="text-base font-normal text-muted">{t("ready")}</span>
            </p>
          )}
        </div>

        {needs.length === 0 ? (
          <div className="mt-6 rounded-[18px] border border-dashed border-control bg-background p-10 text-center">
            <Icon name="bookmark" className="mx-auto h-8 w-8 text-primary" />
            <p className="mx-auto mt-3 max-w-md text-muted">{t("Shortlist programmes to see the documents their official pages ask for.")}</p>
            <div className="mt-6">
              <Button href="/wizard" variant="solid">
                {t("Find programmes")}
              </Button>
            </div>
          </div>
        ) : (
          <ul className="mt-6 space-y-3">
            {needs.map((n, i) => {
              const status = state.documentStatus[n.id] ?? (n.sourced.length ? "needed" : "not_requested");
              const before = state.documentStatusBefore[n.id];
              const forms = formOrder.filter((f) => n.forms.has(f));
              return (
                <li
                  key={n.id}
                  className="rise-in grid gap-5 rounded-[18px] border border-line bg-background p-5 md:grid-cols-[1fr_230px]"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-serif text-lg font-bold">{t(documentTypes[n.id].label)}</p>
                      <span className={`rounded-[6px] px-2 py-0.5 text-xs font-semibold ${n.sourced.length ? "bg-primary text-white" : "border border-dashed border-control text-foreground/80"}`}>
                        {n.sourced.length ? t("Listed on an official page") : t("Often asked for, not confirmed")}
                      </span>
                    </div>
                    <p className="text-sm text-muted">{t(documentTypes[n.id].note)}</p>
                    {forms.length > 0 && (
                      <p className="mt-3 text-sm">
                        <span className="font-semibold">{t("Form the sources ask for")}:</span> {forms.map((f) => t(formLabels[f].label)).join(", ")}
                      </p>
                    )}
                    {n.sourced.length > 0 && (
                      <details className="mt-3 text-sm">
                        <summary className="inline-block cursor-pointer font-semibold text-primary">{t("What each university says ({n})", { n: n.sourced.length })}</summary>
                        <ul className="mt-2 space-y-3 border-l-2 border-line pl-4">
                          {n.sourced.map(({ programme, requirement }) => (
                            <li key={`${programme.id}-${requirement.id}`} className="leading-[1.55]">
                              <p className="font-semibold">
                                {uniName(getUniversity(programme.universityId).name, t)} · {t(necessityLabels[requirement.mandatory])}
                              </p>
                              <p>{t(requirement.summary)}</p>
                              {requirement.condition && (
                                <p>
                                  <span className="font-semibold">{t("Only in some cases")}:</span> {t(requirement.condition)}
                                </p>
                              )}
                              {requirement.value?.format && (
                                <p>
                                  <span className="font-semibold">{t("Format")}:</span> {t(requirement.value.format)}
                                </p>
                              )}
                              <a href={requirement.evidence[0]?.url ?? programme.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">
                                {t("Official page")} ↗
                              </a>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                    {n.unconfirmed.length > 0 && (
                      <p className="mt-2 text-xs text-muted">
                        {t("We haven't confirmed the document list for: {names}", { names: [...new Set(n.unconfirmed.map((p) => uniName(getUniversity(p.universityId).name, t)))].join(", ") })}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor={`doc-${n.id}`} className="mb-1.5 block text-sm font-semibold text-muted">
                      {t("Where is it?")}
                    </label>
                    <select id={`doc-${n.id}`} value={status} onChange={(e) => studentActions.setDocumentStatus(n.id, e.target.value as DocumentStatus)} className={`${selectClass} text-sm`}>
                      {documentStatuses.map((s) => (
                        <option key={s} value={s}>
                          {t(documentStatusLabels[s])}
                        </option>
                      ))}
                    </select>
                    {before && <p className="mt-2 text-xs text-muted">{t("You marked this \"In progress\" before. Choose where it is now.")}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {(needs.some((n) => n.id === "cv") || needs.some((n) => n.id === "letter")) && (
          <p className="mt-6 text-sm">
            <Link href="/studio" className="font-semibold text-primary underline underline-offset-2">
              {t("Write your CV and letters in the Writing Studio")}
            </Link>
          </p>
        )}
      </section>

      <section>
        <h2 className="font-serif text-[28px] font-semibold">{t("Rules by country")}</h2>
        <p className="mt-2 max-w-2xl text-muted">{t("General guidance, not a rule of any university. Follow your programme's official page, and don't pay for translations or an apostille until it asks for them.")}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {countryRules.map((r) => (
            <button
              key={r.country}
              type="button"
              aria-pressed={country === r.country}
              onClick={() => setCountry(r.country)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${country === r.country ? "border-navy bg-navy text-white" : "border-control bg-background hover:border-primary hover:text-primary"}`}
            >
              {t(r.country)}
            </button>
          ))}
        </div>
        <div key={country} className="rise-in mt-6 grid gap-6 rounded-[18px] border border-line bg-background p-6 md:grid-cols-[1fr_280px] md:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="font-serif text-2xl font-bold">{t(rules.country)}</h3>
              <VerificationBadge status={rules.status} />
            </div>
            <p className="mt-2 leading-[1.6]">{t(rules.summary)}</p>
            {rules.notes.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-sm text-foreground/80">
                {rules.notes.map((n) => (
                  <li key={n} className="flex gap-2">
                    <Icon name="sparkle" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {t(n)}
                  </li>
                ))}
              </ul>
            )}
            <a href={rules.source} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-2">
              {t("Official information")}
            </a>
          </div>
          <dl className="space-y-4 text-sm">
            <Stage title={t("When you apply")} forms={rules.atApplication} />
            <Stage title={t("After an offer")} forms={rules.afterOffer} />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{t("Translate into")}</dt>
              <dd className="mt-1 font-semibold">{t(rules.translationInto)}</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}

function Stage({ title, forms }: { title: string; forms: DocumentForm[] }) {
  const t = useT();
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{title}</dt>
      <dd className="mt-1.5 flex flex-wrap gap-1.5">
        {forms.length ? (
          forms.map((f) => (
            <span key={f} title={t(formLabels[f].detail)} className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-semibold">
              {t(formLabels[f].label)}
            </span>
          ))
        ) : (
          <span className="text-muted">{t("Nothing extra")}</span>
        )}
      </dd>
    </div>
  );
}
