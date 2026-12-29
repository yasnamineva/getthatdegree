"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import { useState } from "react";
import Link from "@/components/link";
import { DateInput, NumberInput, TextInput } from "@/components/fields";
import { Icon } from "@/components/icons";
import { Chip, inputClass } from "@/components/form";
import { OutcomeDialog } from "@/components/outcome-form";
import { ArrowIcon, Button, VerificationBadge } from "@/components/ui";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { daysBetween, formatDate } from "@/lib/format";
import { numberLimits, shiftYears, textLimits } from "@/lib/limits";
import {
  defaultWeights,
  factorLabels,
  hasAcceptedPlace,
  isWaitlisted,
  offerApplications,
  offerDeadlines,
  offerFor,
  offersMeta,
  replyRuleFor,
  scoreOffers,
  ucasWarnings,
  type DecisionWeights,
  type Factor,
  type OfferDetails,
  type ScoredOffer,
} from "@/lib/offers";
import { statusLabel, type ApplicationOutcome } from "@/lib/application-status";
import { studentActions, useHydrated, useStudent, type Application } from "@/lib/student-store";
import type { ApplicationStatus, RouteId } from "@/lib/types";
import { useToday } from "@/lib/use-today";
import { StatusSelect } from "../applications/status-select";
import { useLocale, useT } from "@/i18n/client";

const card = "rounded-[18px] border border-line bg-background";
const smallInput = `${inputClass} !h-10 !px-3 text-sm`;
const eurIn = (locale: string) => (n: number) => `€${Math.round(n).toLocaleString(locale === "bg" ? "bg-BG" : "en-GB")}`;

export function Offers() {
  // Kept up here because recording an answer moves the application to another list, or off the page.
  const [reporting, setReporting] = useState<string | null>(null);
  return (
    <>
      <OffersBoard onDecision={setReporting} />
      {reporting && <OutcomeDialog programmeId={reporting} onClose={() => setReporting(null)} />}
    </>
  );
}

type OnDecision = (programmeId: string) => void;

function OffersBoard({ onDecision }: { onDecision: OnDecision }) {
  const hydrated = useHydrated();
  const state = useStudent();
  const today = useToday();
  const t = useT();

  if (!hydrated) return <p className="py-16 text-center text-muted">{t("Loading your offers…")}</p>;

  const offers = offerApplications(state);
  const waiting = state.applications.filter((a) => a.status === "submitted" || (a.status === "awaiting_decision" && !isWaitlisted(a)));
  const accepted = offers.filter(hasAcceptedPlace);

  if (offers.length === 0) {
    return (
      <div className="space-y-10">
        <div className={`${card} p-8 text-center md:p-12`}>
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon name="award" className="h-7 w-7" />
          </span>
          <h2 className="mt-5 font-serif text-2xl font-bold">{t("No offers yet")}</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            {t("When a university replies, mark the application as an offer here or on your dashboard. You'll then be able to track its conditions and compare it with your other offers.")}
          </p>
        </div>
        {waiting.length > 0 && <Waiting applications={waiting} onDecision={onDecision} />}
        {waiting.length === 0 && (
          <div className="flex justify-center">
            <Button href="/dashboard" variant="solid" arrow>{t("Go to your applications")}</Button>
          </div>
        )}
      </div>
    );
  }

  const routes = [...new Set(offers.map((a) => getProgramme(a.programmeId)!.routeId))];
  const deadlines = offerDeadlines(state).filter((d) => !today || d.date >= today).slice(0, 5);
  const warnings = ucasWarnings(state);

  return (
    <div className="space-y-14">
      {accepted.length > 0 && (
        <Link href="/departure" className="navy-band group flex flex-wrap items-center justify-between gap-4 rounded-[18px] p-6 text-white shadow-soft transition-transform duration-200">
          <span>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-white/75">{t("Place accepted")}</span>
            <span className="mt-1 block font-serif text-2xl font-bold">{t("Get ready to leave: your departure checklist")}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-[18px] bg-white px-4 py-2 font-semibold text-primary">
            {t("Open")} <ArrowIcon className="h-5 w-5" />
          </span>
        </Link>
      )}

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className={`${card} p-6`}>
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold">
            <Icon name="calendar" className="h-5 w-5 text-primary" /> {t("Coming up")}
          </h2>
          {deadlines.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t("Add reply dates, deposit dates and condition deadlines to your offers to see them here.")}</p>
          ) : (
            <ul className="mt-4 divide-y divide-line text-sm">
              {deadlines.map((d, i) => {
                const days = today ? daysBetween(today, d.date) : null;
                return (
                  <li key={i} className="flex items-baseline justify-between gap-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block font-semibold">{t(d.label)}</span>
                      <span className="block truncate text-muted">{d.programme}</span>
                    </span>
                    <span className={`shrink-0 text-right font-semibold ${days !== null && days <= 7 ? "text-magenta" : "text-primary"}`}>
                      <FormattedDate iso={d.date} />
                      {days !== null && <span className="block text-xs font-normal text-muted">{days === 0 ? t("today") : t("in {n} days", { n: days })}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className={`${card} p-6`}>
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold">
            <Icon name="compass" className="h-5 w-5 text-primary" /> {t("How replying works")}
          </h2>
          <ul className="mt-4 space-y-4 text-sm">
            {routes.map((r) => (
              <ReplyRule key={r} routeId={r} />
            ))}
          </ul>
        </div>
      </section>

      {warnings.length > 0 && (
        <div role="alert" className="flex gap-3 rounded-[18px] border border-magenta bg-magenta/5 p-5 text-sm">
          <Icon name="alert" className="h-5 w-5 shrink-0 text-magenta" />
          <ul className="space-y-1">
            {warnings.map((w) => (
              <li key={w}>{t(w)}</li>
            ))}
          </ul>
        </div>
      )}

      <section aria-labelledby="offers-title">
        <h2 id="offers-title" className="font-serif text-[28px] font-semibold leading-[1.3] md:text-[32px]">
          {t("Your offers")} <span className="text-muted">({offers.length})</span>
        </h2>
        <div className="mt-6 space-y-6">
          {offers.map((a) => (
            <OfferCard key={a.programmeId} application={a} offer={offerFor(state, a.programmeId)} onDecision={onDecision} />
          ))}
        </div>
      </section>

      <DecisionHelper weights={state.decisionWeights ?? defaultWeights} scored={scoreOffers(state)} />

      {waiting.length > 0 && <Waiting applications={waiting} onDecision={onDecision} />}

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <VerificationBadge status={offersMeta.status} />
        <span className="text-muted">{t("Reply rules and work rights change. Always follow the instructions in your offer letter and on the official sites.")}</span>
      </div>
    </div>
  );
}

function FormattedDate({ iso }: { iso: string }) {
  const locale = useLocale();
  return <>{formatDate(iso, locale)}</>;
}

function ReplyRule({ routeId }: { routeId: RouteId }) {
  const t = useT();
  const rule = replyRuleFor(routeId);
  return (
    <li>
      <p className="font-semibold">{t(rule.title)}</p>
      <p className="mt-1 leading-[1.6] text-foreground/80">{t(rule.text)}</p>
      {rule.source && (
        <a href={rule.source} target="_blank" rel="noreferrer" className="prose-link mt-1 inline-block text-xs">
          {t("Official source")}
        </a>
      )}
    </li>
  );
}

const replies: { status: ApplicationStatus; outcome?: ApplicationOutcome }[] = [
  { status: "offer_received", outcome: "conditional" },
  { status: "offer_received", outcome: "unconditional" },
  { status: "awaiting_decision", outcome: "waitlisted" },
  { status: "rejected" },
];

function Waiting({ applications, onDecision }: { applications: Application[]; onDecision: OnDecision }) {
  const t = useT();
  return (
    <section className={`${card} p-6`}>
      <h2 className="font-serif text-xl font-bold">{t("Waiting for a decision")}</h2>
      <p className="mt-1 text-sm text-muted">{t("Heard back? Record the answer here.")}</p>
      <ul className="mt-4 divide-y divide-line">
        {applications.map((a) => {
          const p = getProgramme(a.programmeId);
          if (!p) return null;
          return (
            <li key={a.programmeId} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="block font-semibold">{programmeName(p, t)}</span>
                <span className="block text-sm text-muted">{uniName(getUniversity(p.universityId).name, t)}</span>
              </span>
              <span className="flex flex-wrap gap-2">
                {replies.map((r) => (
                  <button
                    key={statusLabel(r)}
                    type="button"
                    onClick={() => {
                      studentActions.setStatus(a.programmeId, r.status, { outcome: r.outcome });
                      onDecision(a.programmeId);
                    }}
                    className="rounded-full border border-control px-3 py-1.5 text-xs font-semibold transition-colors hover:border-primary hover:text-primary"
                  >
                    {t(statusLabel(r))}
                  </button>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function OfferCard({ application, offer, onDecision }: { application: Application; offer: OfferDetails; onDecision: OnDecision }) {
  const t = useT();
  const locale = useLocale();
  const eur = eurIn(locale);
  const programme = getProgramme(application.programmeId)!;
  const university = getUniversity(programme.universityId);
  const save = (patch: Partial<OfferDetails>) => studentActions.saveOffer(programme.id, { ...offer, ...patch });
  const [draft, setDraft] = useState("");
  const isUcas = programme.routeId === "ucas";
  const unmet = offer.conditions.filter((c) => !c.met).length;
  const { outcome } = application;
  const accepted = hasAcceptedPlace(application);

  const statusTone =
    accepted ? "bg-primary text-white" : outcome === "unconditional" ? "bg-cyan/30 text-foreground" : isWaitlisted(application) ? "bg-sand text-foreground" : "bg-magenta/5 text-magenta";

  return (
    <article className={`${card} overflow-hidden`}>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line p-6">
        <div className="min-w-0">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusTone}`}>{t(statusLabel(application))}</span>
          {offer.ucasChoice && (
            <span className="ml-2 inline-block rounded-full border border-primary px-3 py-1 text-xs font-semibold text-primary">
              {offer.ucasChoice === "firm" ? t("UCAS firm") : t("UCAS insurance")}
            </span>
          )}
          <h3 className="mt-3 font-serif text-xl font-bold leading-snug">
            <Link href={`/programmes/${programme.id}`} className="hover:text-primary">{programmeName(programme, t)}</Link>
          </h3>
          <p className="text-sm text-muted">{uniName(university.name, t)} · {t(university.city)}, {t(university.country)}</p>
        </div>
        <StatusSelect application={application} onDecision={onDecision} />
      </header>

      <div className="grid gap-8 p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <DateField label={t("Reply by")} value={offer.replyBy} onChange={(v) => save({ replyBy: v })} />
            <NumberField label={t("Scholarship / year (EUR)")} value={offer.scholarship} onChange={(v) => save({ scholarship: v })} />
            <NumberField label={t("Deposit (EUR)")} value={offer.deposit} onChange={(v) => save({ deposit: v })} />
            <DateField label={t("Deposit due")} value={offer.depositDue} onChange={(v) => save({ depositDue: v })} />
          </div>

          {isUcas && (
            <div>
              <p className="mb-2 text-sm font-semibold text-muted">{t("UCAS reply")}</p>
              <div className="flex flex-wrap gap-2">
                <Chip selected={offer.ucasChoice === "firm"} onClick={() => studentActions.setUcasChoice(programme.id, offer.ucasChoice === "firm" ? null : "firm")}>
                  {t("Firm choice")}
                </Chip>
                <Chip selected={offer.ucasChoice === "insurance"} onClick={() => studentActions.setUcasChoice(programme.id, offer.ucasChoice === "insurance" ? null : "insurance")}>
                  {t("Insurance choice")}
                </Chip>
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-sm font-semibold text-muted">{t("How much do you want it?")}</p>
            <Rating label={t("Course")} value={offer.ratings?.course} onChange={(v) => save({ ratings: { ...offer.ratings, course: v } })} />
            <Rating label={t("City and life")} value={offer.ratings?.life} onChange={(v) => save({ ratings: { ...offer.ratings, life: v } })} />
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold text-muted">{t("Conditions")}</p>
            {outcome === "conditional" && (
              <span className={`text-xs font-semibold ${unmet ? "text-magenta" : "text-primary"}`}>
                {offer.conditions.length === 0 ? t("Add the conditions from your offer") : unmet ? t("{n} still to meet", { n: unmet }) : t("All met")}
              </span>
            )}
          </div>
          {offer.conditions.length > 0 && (
            <ul className="mt-2 space-y-2">
              {offer.conditions.map((c) => (
                <li key={c.id} className="flex items-start gap-3 rounded-[18px] border border-line p-3">
                  <button
                    type="button"
                    aria-pressed={c.met}
                    aria-label={c.met ? t("Mark as not met") : t("Mark as met")}
                    onClick={() => save({ conditions: offer.conditions.map((x) => (x.id === c.id ? { ...x, met: !x.met } : x)) })}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${c.met ? "border-primary bg-primary text-white" : "border-control hover:border-primary"}`}
                  >
                    {c.met && <Icon name="check" className="h-3.5 w-3.5" />}
                  </button>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm ${c.met ? "text-muted line-through" : ""}`}>{c.text}</span>
                    <OfferDate
                      aria-label={t("Deadline for this condition")}
                      value={c.due}
                      onChange={(due) => save({ conditions: offer.conditions.map((x) => (x.id === c.id ? { ...x, due } : x)) })}
                      className="mt-1 rounded border border-line px-2 py-0.5 text-xs text-muted"
                    />
                  </span>
                  <button
                    type="button"
                    aria-label={t("Remove condition")}
                    onClick={() => save({ conditions: offer.conditions.filter((x) => x.id !== c.id) })}
                    className="text-lg leading-none text-muted hover:text-magenta"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const text = draft.trim();
              if (!text) return;
              save({ conditions: [...offer.conditions, { id: crypto.randomUUID(), text, met: false }] });
              setDraft("");
            }}
          >
            <div className="min-w-0 flex-1">
              <TextInput
                kind="mixed"
                maxLength={textLimits.line}
                value={draft}
                onChange={setDraft}
                placeholder={t("e.g. Matura average 5.50 and IELTS 6.5 by 31 July")}
                aria-label={t("New condition")}
                className={smallInput}
              />
            </div>
            <button type="submit" className="h-10 shrink-0 rounded-full bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover">
              {t("Add")}
            </button>
          </form>
          {outcome === "unconditional" && offer.conditions.length === 0 && <p className="mt-3 text-sm text-muted">{t("Unconditional: the place is yours if you accept.")}</p>}
          {(offer.deposit ?? 0) > 0 && (
            <p className="mt-4 text-sm">
              <span className="font-semibold">{t("Deposit")}:</span> {eur(offer.deposit!)}
              {offer.depositDue && <> · {t("due {date}", { date: formatDate(offer.depositDue, locale) })}</>}
            </p>
          )}
        </div>
      </div>

      {!accepted && (
        <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-line bg-sand/60 px-6 py-4">
          <button type="button" onClick={() => studentActions.setStatus(programme.id, "withdrawn", { outcome: "declined" })} className="text-sm font-semibold text-muted hover:text-magenta">
            {t("Decline this offer")}
          </button>
          <button
            type="button"
            onClick={() => studentActions.setStatus(programme.id, "offer_received", { outcome: "accepted" })}
            className="group inline-flex h-10 items-center gap-1 rounded-full bg-primary pl-4 pr-3 text-sm font-semibold text-white transition-all hover:bg-primary-hover"
          >
            {t("I've accepted this place")} <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </footer>
      )}
    </article>
  );
}

/** Replies, deposits and conditions belong to one admissions cycle: from a year ago to three years ahead. */
function OfferDate(props: Omit<React.ComponentProps<typeof DateInput>, "from" | "to" | "type">) {
  const today = useToday() ?? "2026-01-01";
  return <DateInput {...props} from={shiftYears(today, -1)} to={shiftYears(today, 3)} />;
}

function DateField({ label, value, onChange }: { label: string; value?: string; onChange: (v: string | undefined) => void }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-muted">{label}</span>
      <OfferDate value={value} onChange={onChange} className={smallInput} />
    </label>
  );
}

function NumberField({ label, value, onChange }: { label: string; value?: number; onChange: (v: number | undefined) => void }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold text-muted">{label}</span>
      <NumberInput limit={numberLimits.money} value={value} onChange={onChange} className={smallInput} />
    </label>
  );
}

function Rating({ label, value, onChange }: { label: string; value?: number; onChange: (v: number) => void }) {
  const t = useT();
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-sm">{label}</span>
      <span className="flex gap-1" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={t("{n} of 5", { n })}
            onClick={() => onChange(n)}
            className={`h-7 w-7 rounded-full border text-xs font-semibold transition-colors ${
              value !== undefined && n <= value ? "border-primary bg-primary text-white" : "border-control text-muted hover:border-primary"
            }`}
          >
            {n}
          </button>
        ))}
      </span>
    </div>
  );
}

const factors: Factor[] = ["course", "life", "cost", "certainty", "work"];

function DecisionHelper({ weights, scored }: { weights: DecisionWeights; scored: ScoredOffer[] }) {
  const t = useT();
  const locale = useLocale();
  const eur = eurIn(locale);
  if (scored.length === 0) return null;
  const setWeight = (f: Factor, v: number) => studentActions.saveDecisionWeights({ ...weights, [f]: v });
  const weightNames = [t("Ignore"), t("A little"), t("Matters"), t("Very important")];

  return (
    <section aria-labelledby="decide-title" className="rounded-[18px] border border-line bg-background">
      <div className="border-b border-line p-6">
        <h2 id="decide-title" className="font-serif text-[28px] font-semibold leading-[1.3] md:text-[32px]">{t("Compare your offers")}</h2>
        <p className="mt-2 max-w-2xl text-muted">
          {t("Set what matters to you. The score is simple arithmetic you can see, not a recommendation: talk it through with your family.")}
        </p>
      </div>
      <div className="grid gap-8 p-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="space-y-5">
          {factors.map((f) => (
            <label key={f} className="block">
              <span className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold">{t(factorLabels[f].label)}</span>
                <span className="text-xs text-primary">{weightNames[weights[f]]}</span>
              </span>
              <input type="range" min={0} max={3} step={1} value={weights[f]} onChange={(e) => setWeight(f, Number(e.target.value))} className="range mt-2 w-full" />
              <span className="mt-1 block text-xs leading-snug text-muted">{t(factorLabels[f].help)}</span>
            </label>
          ))}
        </div>
        <ol className="space-y-4">
          {scored.map((s, i) => (
            <li key={s.application.programmeId} className={`rounded-[18px] border p-5 ${i === 0 ? "border-primary shadow-[0_0_0_1px_var(--primary)]" : "border-line"}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-serif text-lg font-bold leading-snug">
                    <span className="mr-2 text-primary">{i + 1}.</span>
                    {s.title}
                  </p>
                  <p className="text-sm text-muted">{uniName(s.university, t)} · {t(s.country)}</p>
                </div>
                <span className="shrink-0 font-serif text-3xl font-bold text-primary">{s.total}</span>
              </div>
              <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                {factors.map((f) => (
                  <div key={f} className={weights[f] === 0 ? "opacity-40" : ""}>
                    <dt className="flex justify-between text-xs text-muted">
                      <span>{t(factorLabels[f].label)}</span>
                      <span>{s.parts[f] === null ? f === "cost" ? (s.costIsMaximum ? t("depends on family income") : t("not known")) : t("not rated") : `${Math.round(s.parts[f]! * 100)}`}</span>
                    </dt>
                    <dd className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/10">
                      <span className="block h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(s.parts[f] ?? 0) * 100}%` }} />
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs leading-[1.6] text-muted">
                {s.netCost === null ? (
                  <>{t("Cost not known: we don't have a confirmed fee.")} · </>
                ) : (
                  <>
                    {t("Whole degree: {cost}", { cost: s.costIsMaximum ? t("up to {amount}", { amount: eur(s.netCost) }) : eur(s.netCost) })}
                    {s.scholarshipTotal > 0 && ` ${t("(after {amount} scholarship)", { amount: eur(s.scholarshipTotal) })}`}
                    {" · "}
                  </>
                )}
                {t(s.work.text)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
