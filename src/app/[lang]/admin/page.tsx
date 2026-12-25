import Link from "@/components/link";
import { Icon } from "@/components/icons";
import { getT } from "@/i18n/server";
import { currentVersions, openCounts } from "@/lib/server/admin-data";
import { records } from "@/lib/records";
import { AdminPage } from "./gate";
import { QualityPanel } from "./quality-panel";

export default async function AdminOverview() {
  const t = await getT();
  return (
    <AdminPage title={t("Is our data right today?")} lead={t("See what is sourced, what is getting old and what needs a decision from a person.")}>
      {async ({ db }) => {
        const [versions, open] = await Promise.all([currentVersions(db), openCounts(db)]);
        const waiting = versions.filter((v) => v.status === "needs_review").length;
        return (
          <>
            <Link href="/admin/records" className="navy-band group flex flex-wrap items-center justify-between gap-4 rounded-[18px] p-6 text-white">
              <span>
                <span className="block font-serif text-2xl font-bold">
                  {versions.length === 0
                    ? t("No records in the review database yet")
                    : waiting === 1
                      ? t("1 record is waiting for a decision")
                      : t("{n} records are waiting for a decision", { n: waiting })}
                </span>
                <span className="mt-1 block text-white/80">
                  {versions.length === 0 ? t("Send them with scripts/push-records.mjs. The numbers below come from the published files.") : t("Compare each value with its quote and the official page.")}
                </span>
              </span>
              <Icon name="flag" className="h-8 w-8 text-cyan" />
            </Link>
            {/* The site serves the JSON, so its quality is what students get. */}
            <QualityPanel records={records} open={open} />
            <p className="text-sm text-muted">{t("Approvals reach the site after scripts/pull-approved-records.mjs and the next deploy. To find broken links, run scripts/check-links.mjs.")}</p>
          </>
        );
      }}
    </AdminPage>
  );
}
