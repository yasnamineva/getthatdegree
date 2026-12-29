"use client";

import { programmeName } from "@/lib/programme-name";
import { useState } from "react";
import Link from "@/components/link";
import { Icon } from "@/components/icons";
import { Chip, selectClass } from "@/components/form";
import { VerificationBadge } from "@/components/ui";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { countryFacts, getCountry } from "@/lib/countries";
import { departureChecklist, departureMeta, stageLabels, stageOrder, type DepartureItem } from "@/lib/departure";
import { hasAcceptedPlace } from "@/lib/offers";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";
import { useT } from "@/i18n/client";

export function Departure() {
  const hydrated = useHydrated();
  const state = useStudent();
  const t = useT();
  const [picked, setPicked] = useState<string | null>(null);

  if (!hydrated) return <p className="py-16 text-center text-muted">{t("Loading your checklist…")}</p>;

  const accepted = state.applications
    .filter((a) => hasAcceptedPlace(a))
    .map((a) => getProgramme(a.programmeId))
    .filter((p) => p !== undefined)
    .map((p) => ({ programme: p, country: getCountry(getUniversity(p.universityId).country) }))
    .filter((x) => x.country);
  const acceptedIds = [...new Set(accepted.map((x) => x.country!.id))];
  // Nothing accepted yet: preview the destination of the student's first offer.
  const offerCountry = state.applications
    .filter((a) => a.status === "offer_received")
    .map((a) => getProgramme(a.programmeId))
    .map((p) => p && getCountry(getUniversity(p.universityId).country)?.id)
    .find(Boolean);
  const countryId = picked ?? acceptedIds[0] ?? offerCountry ?? null;
  const country = countryId ? countryFacts.find((c) => c.id === countryId) : undefined;

  const items = countryId ? departureChecklist(countryId) : [];
  const key = (item: DepartureItem) => `${countryId}:${item.id}`;
  const done = items.filter((i) => state.departure[key(i)]).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          {accepted.length > 0 ? (
            <>
              <p className="text-sm font-semibold text-plum">{t("You accepted")}</p>
              <p className="mt-1 font-serif text-2xl font-bold">{accepted.map((x) => programmeName(x.programme, t)).join(" · ")}</p>
            </>
          ) : (
            <>
              <p className="font-serif text-2xl font-bold">{t("Pick a destination to preview")}</p>
              <p className="mt-1 max-w-xl text-muted">
                {t("Once you accept a place on the")}{" "}
                <Link href="/offers" className="prose-link">{t("Offers page")}</Link>
                {t(", your destination is chosen for you.")}
              </p>
            </>
          )}
        </div>
        <label className="block w-full sm:w-72">
          <span className="mb-1.5 block text-sm font-semibold text-muted">{t("Destination")}</span>
          <select value={countryId ?? ""} onChange={(e) => setPicked(e.target.value || null)} className={selectClass}>
            <option value="">{t("Choose a country")}</option>
            {countryFacts.map((c) => (
              <option key={c.id} value={c.id}>{t(c.name)}</option>
            ))}
          </select>
        </label>
      </div>

      {acceptedIds.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {acceptedIds.map((id) => (
            <Chip key={id} selected={id === countryId} onClick={() => setPicked(id)}>
              {t(countryFacts.find((c) => c.id === id)!.name)}
            </Chip>
          ))}
        </div>
      )}

      {!country && (
        <div className="navy-band rounded-[26px] p-7 text-white md:p-12">
          <ol className="grid gap-x-16 border-t border-white/25 md:grid-cols-2">
            {stageOrder.map((stage) => (
              <li key={stage} className="border-b border-white/25 py-5">
                <p className="text-[15px] text-cyan">{t(stageLabels[stage].when)}</p>
                <p className="mt-1 text-[19px] font-semibold leading-snug">{t(stageLabels[stage].title)}</p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {country && (
        <>
          <div className="navy-band rounded-[18px] p-6 text-white shadow-soft md:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <p className="font-serif text-2xl font-bold">{t("{country} checklist", { country: t(country.name) })}</p>
              <p className="font-serif text-3xl font-bold">{pct}%</p>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("Checklist progress")}>
              <span className="block h-full rounded-full bg-cyan transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-3 text-sm text-white/80">{t("{done} of {total} done", { done, total: items.length })}</p>
          </div>

          <ol className="grid gap-6 md:grid-cols-2">
            {stageOrder.map((stage, si) => {
              const stageItems = items.filter((i) => i.stage === stage);
              if (stageItems.length === 0) return null;
              return (
                <li key={stage} className="rounded-[18px] border border-line bg-background p-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-serif text-xl font-bold">
                      <span className="mr-2 text-primary">{si + 1}</span>
                      {t(stageLabels[stage].title)}
                    </h2>
                    <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.1em] text-muted">{t(stageLabels[stage].when)}</span>
                  </div>
                  <ul className="mt-4 space-y-3">
                    {stageItems.map((item) => {
                      const checked = Boolean(state.departure[key(item)]);
                      const external = item.href?.startsWith("http");
                      return (
                        <li key={item.id} className="flex gap-3">
                          <button
                            type="button"
                            aria-pressed={checked}
                            aria-label={t(item.title)}
                            onClick={() => studentActions.toggleDeparture(key(item))}
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${checked ? "border-primary bg-primary text-white" : "border-control hover:border-primary"}`}
                          >
                            {checked && <Icon name="check" className="h-3.5 w-3.5" />}
                          </button>
                          <span className="min-w-0">
                            <span className={`block text-sm font-semibold ${checked ? "text-muted line-through" : ""}`}>{t(item.title)}</span>
                            <span className="mt-0.5 block text-sm leading-[1.55] text-foreground/75">{t(item.detail)}</span>
                            {item.href &&
                              (external ? (
                                <a href={item.href} target="_blank" rel="noreferrer" className="prose-link mt-1 inline-block text-xs">{t("Official information")}</a>
                              ) : (
                                <Link href={item.href} className="prose-link mt-1 inline-block text-xs">{t("Open in GetThatDegree")}</Link>
                              ))}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <VerificationBadge status={departureMeta.status} />
            <span className="text-muted">{t("Rules for visas, registration and health cover change. Check each official link before you act.")}</span>
          </div>
        </>
      )}
    </div>
  );
}
