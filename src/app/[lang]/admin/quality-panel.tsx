import { connection } from "next/server";
import { getLocale, getT } from "@/i18n/server";
import { programmes } from "@/lib/catalog";
import { formatNumber } from "@/lib/format";
import { records } from "@/lib/records";
import { qualityOverview } from "@/lib/server/quality";
import type { ProgrammeRecord } from "@/lib/evidence";

/** The numbers from §14. `open` needs the database; without it those two are left out, not shown as zero. */
export async function QualityPanel({ records: list, open }: { records: ProgrammeRecord[]; open?: { tickets: number; issues: number } }) {
  await connection();
  const t = await getT();
  const locale = await getLocale();
  const q = qualityOverview(list, programmes.length, new Date().toISOString().slice(0, 10));
  const pct = (v: number | null) => (v === null ? t("No data") : `${formatNumber(v * 100, locale)}%`);
  const tiles: { label: string; value: string; note: string }[] = [
    { label: t("Programmes with a record"), value: pct(q.recordShare), note: t("{n} of {total}", { n: q.withRecord, total: q.programmes }) },
    { label: t("Critical values with an official source"), value: pct(q.criticalShare), note: t("{n} of {total}: grades, language, tuition, deadline", { n: q.criticalSourced, total: q.criticalTotal }) },
    { label: t("Approved by a person"), value: formatNumber(q.humanVerified, locale), note: t("of {total} records", { total: q.withRecord }) },
    {
      label: t("Median age of a date check"),
      value: q.medianDateAge === null ? t("No data") : t("{n} days", { n: q.medianDateAge }),
      note: t("{n} dates checked, {stale} older than a month", { n: q.datesChecked, stale: q.staleDates }),
    },
    { label: t("Stale records"), value: pct(q.staleShare), note: t("{n} of {total}", { n: q.stale, total: q.withRecord }) },
    { label: t("Records with a conflict"), value: formatNumber(q.conflicts, locale), note: t("Official pages disagree") },
    { label: t("Records with blocking errors"), value: formatNumber(q.blocked, locale), note: t("Can't be approved until fixed") },
    ...(open
      ? [
          { label: t("Open tickets"), value: formatNumber(open.tickets, locale), note: t("Reports waiting for a person") },
          { label: t("Open data issues"), value: formatNumber(open.issues, locale), note: t("Found by automatic checks") },
        ]
      : []),
  ];
  return (
    <section aria-labelledby="quality-title">
      <h2 id="quality-title" className="font-serif text-2xl font-bold">
        {t("Data quality today")}
      </h2>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((tile) => (
          <div key={tile.label} className="flex flex-col rounded-[18px] border border-line bg-background p-5">
            <dt className="text-sm font-semibold">{tile.label}</dt>
            <dd className="mt-2 font-serif text-[32px] font-bold leading-none text-primary">{tile.value}</dd>
            <dd className="mt-2 text-sm text-muted">{tile.note}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Computed from the published JSON, which holds no private data. */
export const PublicQuality = () => <QualityPanel records={records} />;
