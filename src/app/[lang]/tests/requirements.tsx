"use client";

import { uniName } from "@/lib/university-name";
import { languageResult } from "@/lib/limits";
import { programmeName } from "@/lib/programme-name";
import Link from "@/components/link";
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/icons";
import { ArrowIcon, Button } from "@/components/ui";
import { languageTestName } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { requiredTests, universityName, type AdmissionRequirement, type LanguageRequirement } from "@/lib/test-prep";
import { useHydrated, useStudent } from "@/lib/student-store";
import { useToday } from "@/lib/use-today";
import { useLocale, useT } from "@/i18n/client";
import type { T } from "@/i18n/translate";

const eur = (n: number, t: T, locale: string) => (n === 0 ? t("See official site") : `≈ €${n.toLocaleString(locale === "bg" ? "bg-BG" : "en-GB")}`);

export function Requirements() {
  const hydrated = useHydrated();
  const state = useStudent();
  const today = useToday();
  const t = useT();

  if (!hydrated || !today) return <div className="h-[420px] animate-pulse rounded-[18px] bg-white/60" />;

  const req = requiredTests(state, today);

  if (req.programmeCount === 0) {
    return (
      <div className="rounded-[18px] border border-line bg-background p-8 text-center shadow-soft sm:p-12">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/[0.07] text-primary">
          <Icon name="target" className="h-8 w-8" />
        </span>
        <h2 className="mt-5 font-serif text-[28px] font-semibold">{t("Shortlist programmes to see your tests")}</h2>
        <p className="mx-auto mt-3 max-w-lg text-muted">
          {t("We use the confirmed requirements of the programmes you shortlist to find the fewest tests that cover them. We suggest dates only when a deadline is confirmed.")}
        </p>
        <div className="mt-8 flex justify-center">
          <Button href="/wizard" variant="solid">
            {t("Find programmes with the wizard")}
          </Button>
        </div>
      </div>
    );
  }

  const open = req.language.filter((r) => !r.met).length + req.admission.filter((r) => !r.met && r.options.length > 0).length;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-[28px] font-semibold leading-[1.2] md:text-[34px]">{t("Your requirements")}</h2>
          <p className="mt-2 text-muted">
            {req.programmeCount === 1 ? t("From 1 shortlisted programme.") : t("From {n} shortlisted programmes.", { n: req.programmeCount })}{" "}
            {open === 0 ? t("All confirmed test requirements are covered.") : open === 1 ? t("1 test still to take.") : t("{n} tests still to take.", { n: open })}
          </p>
        </div>
        <Link href="/profile#languages" className="group inline-flex items-center gap-1 text-sm font-semibold text-primary">
          {t("Add certificates to your profile")}
          <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {req.language.length > 0 && (
        <section aria-labelledby="lang-req">
          <h3 id="lang-req" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-plum">
            <Icon name="language" className="h-4 w-4" /> {t("Language")}
          </h3>
          <ul className="mt-4 grid gap-5 lg:grid-cols-2">
            {req.language.map((r, i) => (
              <LanguageCard key={r.test.id} r={r} index={i} />
            ))}
          </ul>
        </section>
      )}

      {req.admission.length > 0 && (
        <section aria-labelledby="adm-req">
          <h3 id="adm-req" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-plum">
            <Icon name="pencil" className="h-4 w-4" /> {t("Admission tests and exams")}
          </h3>
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-[18px] border border-line bg-background">
            {req.admission.map((r, i) => (
              <AdmissionRow key={`${r.programme.id}-${r.text}`} r={r} index={i} />
            ))}
          </ul>
        </section>
      )}

      {req.noLanguage.length > 0 && (
        <p className="flex gap-2 text-sm text-muted">
          <Icon name="alert" className="h-5 w-5 shrink-0" />
          {t("We haven't confirmed the language requirement for {programmes}. Check each official page.", {
            programmes: req.noLanguage.map((p) => programmeName(p, t)).join(", "),
          })}
        </p>
      )}
    </div>
  );
}

function LanguageCard({ r, index }: { r: LanguageRequirement; index: number }) {
  const t = useT();
  const locale = useLocale();
  return (
    <li
      className="rise-in relative overflow-hidden rounded-[18px] border border-line bg-background transition-all duration-200 ease-in-out hover:shadow-[0_10px_24px_-12px_rgba(43,45,74,0.45)]"
      style={{ "--i": index } as CSSProperties}
    >
      <div className="p-6 pl-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.met ? "bg-cyan text-ink" : "bg-magenta text-white"}`}>
              {r.met ? t("Covered") : t("To take")}
            </span>
            <h4 className="mt-3 font-serif text-[22px] font-bold leading-tight">
              <Link href={`/tests/${r.test.id}`} className="transition-colors hover:text-primary-hover">
                {r.test.name}
              </Link>
            </h4>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">{t("Target score")}</p>
            <p className="font-serif text-[32px] font-bold leading-none text-primary">{r.target}</p>
          </div>
        </div>
        {r.certificate && (
          <p className="mt-3 text-sm">
            {t("Your {test}:", { test: languageTestName(r.certificate.test) })} <strong>{languageResult(r.certificate) ?? t("no score yet")}</strong>
            {!r.met && ` (${t("{n} to go", { n: (r.target - r.certificate.score).toFixed(1).replace(/\.0$/, "") })})`}
          </p>
        )}
        <p className="mt-4 text-sm font-semibold">
          {r.programmes.length === 1 ? t("Covers 1 programme") : t("Covers {n} programmes", { n: r.programmes.length })}
        </p>
        <ul className="mt-1 space-y-0.5 text-sm text-foreground/80">
          {r.programmes.slice(0, 4).map((p) => (
            <li key={p.id} className="truncate">
              {programmeName(p, t)} · {uniName(universityName(p), t)}
            </li>
          ))}
          {r.programmes.length > 4 && <li className="text-muted">{t("and {n} more", { n: r.programmes.length - 4 })}</li>}
        </ul>
      </div>
      {!r.met && (
        <dl className="grid grid-cols-1 gap-2 border-t sm:grid-cols-3 border-line bg-sand/50 px-8 py-3 text-sm">
          <Fact label={t("Suggested: register by")} value={r.registerBy ? formatDate(r.registerBy, locale) : t("No confirmed deadline")} />
          <Fact label={t("Suggested: sit it by")} value={r.takeBy ? formatDate(r.takeBy, locale) : t("No confirmed deadline")} strong />
          <Fact label={t("Fee")} value={eur(r.test.costEur, t, locale)} />
        </dl>
      )}
      {r.met && r.deadline && (
        <p className="border-t border-line bg-sand/50 px-8 py-3 text-sm">
          <Icon name="check" className="mr-1 inline h-4 w-4 text-[#1b6cb0]" />{" "}
          {t("Meets the published minimum score. Next confirmed deadline: {date}.", { date: formatDate(r.deadline.deadline.date, locale) })}
        </p>
      )}
    </li>
  );
}

function AdmissionRow({ r, index }: { r: AdmissionRequirement; index: number }) {
  const t = useT();
  const locale = useLocale();
  return (
    <li className="rise-in grid gap-3 px-6 py-4 sm:grid-cols-[1fr_auto] sm:items-center" style={{ "--i": index } as CSSProperties}>
      <div className="min-w-0">
        <p className="font-semibold">{t(r.text)}</p>
        <p className="truncate text-sm text-muted">
          {programmeName(r.programme, t)} · {uniName(universityName(r.programme), t)}
        </p>
        {r.options.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {r.options.map((test) => (
              <Link
                key={test.id}
                href={`/tests/${test.id}`}
                className="rounded-full border border-control px-3 py-0.5 text-xs font-semibold transition-colors hover:border-primary hover:text-primary"
              >
                {test.short}
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-xs text-muted">{t("Set by the university: check the programme page for dates and content.")}</p>
        )}
      </div>
      <div className="text-sm sm:text-right">
        {r.met ? (
          <span className="font-semibold text-[#1b6cb0]">{t("Taken")}</span>
        ) : r.takeBy && r.options.length > 0 ? (
          <>
            <span className="text-xs text-muted">{t("Suggested: sit it by")}</span>
            <span className="block font-semibold">{formatDate(r.takeBy, locale)}</span>
          </>
        ) : r.deadline ? (
          <>
            <span className="text-xs text-muted">{t("Application deadline")}</span>
            <span className="block font-semibold">{formatDate(r.deadline.date, locale)}</span>
          </>
        ) : null}
      </div>
    </li>
  );
}

function Fact({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={strong ? "font-semibold text-magenta" : "font-semibold"}>{value}</dd>
    </div>
  );
}
