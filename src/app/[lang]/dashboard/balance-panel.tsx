"use client";

import Link from "@/components/link";
import { FitTag } from "../wizard/results/fit";
import { Icon } from "@/components/icons";
import { ArrowIcon } from "@/components/ui";
import { getProgramme } from "@/lib/catalog";
import { fitInfo, fitLabels, shortlistBalance } from "@/lib/matching";
import { offerApplications, offerDeadlines } from "@/lib/offers";
import type { StudentState } from "@/lib/student-store";
import { formatDate } from "@/lib/format";
import { useLocale, useT } from "@/i18n/client";

/** How the shortlist compares with what universities publish, plus an offers shortcut. */
export function BalancePanel({ state, today }: { state: StudentState; today: string }) {
  const t = useT();
  const locale = useLocale();
  const balance = shortlistBalance(state, today);
  const offers = offerApplications(state);
  const nextOffer = offerDeadlines(state).find((d) => d.date >= today);
  const items = [...balance.items].sort((a, b) => fitLabels.indexOf(a.fit) - fitLabels.indexOf(b.fit));

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <div className="min-w-0 rounded-[18px] border border-line bg-background p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold">{t("How your choices compare")}</h2>
          <Link href="/wizard" className="text-sm font-semibold text-primary hover:text-primary-hover">{t("Find more")}</Link>
        </div>
        {items.length > 0 && (
          <dl className="mt-5 flex flex-wrap gap-2">
            {fitLabels.filter((k) => balance.counts[k] > 0).map((k) => (
              <div key={k} className="flex flex-row-reverse items-center gap-2 rounded-[18px] border border-line px-3 py-2">
                <dt className="text-sm">{t(fitInfo[k].name)}</dt>
                <dd className="font-serif text-xl font-bold">{balance.counts[k]}</dd>
              </div>
            ))}
          </dl>
        )}
        <p className={`mt-4 flex items-start gap-2 text-sm ${balance.advice.tone === "warn" ? "text-plum" : "text-foreground/80"}`}>
          <Icon name={balance.advice.tone === "warn" ? "alert" : "check"} className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t(balance.advice.key)}</span>
        </p>
        {items.length > 0 && (
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {items.slice(0, 6).map((i) => (
              <li key={i.programmeId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-2.5 text-sm">
                <Link href={`/programmes/${i.programmeId}`} className="min-w-0 font-semibold hover:text-primary">
                  {getProgramme(i.programmeId)!.name}
                </Link>
                <FitTag fit={i.fit} />
              </li>
            ))}
          </ul>
        )}
        {items.length > 6 && (
          <Link href="/compare" className="mt-3 inline-block text-sm font-semibold text-primary hover:text-primary-hover">{t("{n} more", { n: items.length - 6 })}</Link>
        )}
      </div>

      <Link
        href="/offers"
        className="group flex flex-col justify-between rounded-[18px] border border-line bg-background p-6 transition-transform duration-200"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-plum">{t("Offers and decision")}</p>
          <p className="mt-3 font-serif text-[26px] font-bold leading-tight">
            {offers.length === 0 ? t("No offers yet") : offers.length === 1 ? t("1 offer") : t("{n} offers", { n: offers.length })}
          </p>
          <p className="mt-2 text-sm leading-[1.55] text-muted">
            {nextOffer
              ? t("Next: {label} by {date}", { label: t(nextOffer.label), date: formatDate(nextOffer.date, locale) })
              : t("Track conditions, deposits and reply dates, then compare offers side by side.")}
          </p>
        </div>
        <span className="mt-6 inline-flex items-center gap-1 self-start font-semibold text-primary transition-all group-hover:tracking-[0.02em]">
          {t("Open")} <ArrowIcon className="h-5 w-5" />
        </span>
      </Link>
    </section>
  );
}
