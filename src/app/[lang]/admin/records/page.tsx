import Link from "@/components/link";
import { getLocale, getT } from "@/i18n/server";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { isStaleRecord, type ProgrammeRecord, type RecordStatus } from "@/lib/evidence";
import { formatDate } from "@/lib/format";
import { checkRecord } from "@/lib/record-quality";
import { records } from "@/lib/records";
import { currentVersions } from "@/lib/server/admin-data";
import { AdminPage } from "../gate";
import { StatusTag } from "../status";

type Row = { record: ProgrammeRecord; status: RecordStatus; version: number | null };

/** What a reviewer should look at first. */
const order: RecordStatus[] = ["needs_review", "stale", "researching", "draft", "verified", "published", "withdrawn", "archived"];

export default async function AdminRecords() {
  const t = await getT();
  const locale = await getLocale();
  return (
    <AdminPage title={t("Programme records")} lead={t("Every record with the problems our automatic checks found. Records waiting for a decision come first.")}>
      {async ({ db }) => {
        const versions = await currentVersions(db);
        const inDb = new Set(versions.map((v) => v.programme_id));
        const rows: Row[] = [
          ...versions.map((v) => ({ record: v.payload, status: v.status, version: v.version })),
          ...records.filter((r) => !inDb.has(r.programmeId)).map((r) => ({ record: r, status: r.status, version: null })),
        ].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status) || a.record.programmeId.localeCompare(b.record.programmeId));
        const today = new Date().toISOString().slice(0, 10);
        if (!rows.length) return <p className="rounded-[18px] border border-line bg-background p-6">{t("There are no records yet.")}</p>;
        return (
          <ul className="space-y-4">
            {rows.map(({ record, status, version }) => {
              const programme = getProgramme(record.programmeId);
              const issues = checkRecord(record);
              const errors = issues.filter((i) => i.severity === "error").length;
              return (
                <li key={record.programmeId} className="rounded-[18px] border border-line bg-background p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-serif text-lg font-bold">
                        <Link href={`/admin/records/${record.programmeId}`} className="text-primary underline underline-offset-4 hover:text-primary-hover">
                          {record.officialTitle}
                        </Link>
                      </h2>
                      <p className="text-sm text-muted">
                        {programme ? getUniversity(programme.universityId).name : record.programmeId} · {record.academicYear}
                        {version !== null && ` · ${t("version {n}", { n: version })}`}
                      </p>
                    </div>
                    <StatusTag status={status} />
                  </div>
                  <p className="mt-3 text-sm">
                    {t("Checked on {date}", { date: formatDate(record.checkedAt, locale) })}
                    {isStaleRecord(record.checkedAt, today) && <strong> · {t("too old, check the sources again")}</strong>}
                    {version === null && ` · ${t("not in the review database yet")}`}
                  </p>
                  {issues.length > 0 && (
                    <details className="mt-2 text-sm">
                      <summary className="cursor-pointer font-semibold">
                        {t("{errors} blocking, {warnings} to look at", { errors, warnings: issues.length - errors })}
                      </summary>
                      <IssueList issues={issues} t={t} />
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
        );
      }}
    </AdminPage>
  );
}

function IssueList({ issues, t }: { issues: ReturnType<typeof checkRecord>; t: (key: string) => string }) {
  return (
    <ul className="mt-2 space-y-1">
      {issues.map((i, n) => (
        <li key={n} className="break-words">
          <strong>{i.severity === "error" ? t("Blocking") : t("Look at")}</strong> · <code>{i.field}</code>: {t(i.message)}
        </li>
      ))}
    </ul>
  );
}
