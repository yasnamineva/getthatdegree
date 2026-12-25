import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import Link from "@/components/link";
import { getLocale, getT } from "@/i18n/server";
import { getProgramme, getUniversity, programmes } from "@/lib/catalog";
import { effectiveDateStatus, type Evidence, type ProgrammeRecord } from "@/lib/evidence";
import { formatDate, formatNumber } from "@/lib/format";
import { checkRecord } from "@/lib/record-quality";
import { getRecord } from "@/lib/records";
import { reviewsOf, versionsOf } from "@/lib/server/admin-data";
import { AdminPage } from "../../gate";
import { StatusTag } from "../../status";
import { ReviewPanel } from "./review-panel";

/** Known ids let the shared header prerender. The page frame holds no private data: the record loads after the access check. */
export function generateStaticParams() {
  return programmes.map((p) => ({ id: p.id }));
}

export default function AdminRecordPage({ params }: PageProps<"/[lang]/admin/records/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] !bg-sand" />}>
      <Detail params={params} />
    </Suspense>
  );
}

const decisions: Record<string, string> = { approve: "Approved", reject: "Rejected", request_research: "Sent back for research" };

async function Detail({ params }: Pick<PageProps<"/[lang]/admin/records/[id]">, "params">) {
  const { id } = await params;
  const t = await getT();
  const locale = await getLocale();
  const programme = getProgramme(id);
  if (!programme) notFound();

  return (
    <AdminPage title={programme.name} lead={getUniversity(programme.universityId).name}>
      {async ({ db, userId, role }) => {
        const versions = await versionsOf(db, id);
        const current = versions[0];
        const record = current?.payload ?? getRecord(id);
        if (!record) return <p className="rounded-[18px] border border-line bg-background p-6">{t("We hold no record for this programme yet.")}</p>;
        const reviews = await reviewsOf(db, versions.map((v) => v.id));
        const issues = checkRecord(record);
        const errors = issues.filter((i) => i.severity === "error").length;
        const today = new Date().toISOString().slice(0, 10);
        return (
          <>
            <Link href="/admin/records" className="font-semibold text-primary hover:underline">
              ← {t("All records")}
            </Link>
            <Card title={t("Record")} aside={<StatusTag status={current?.status ?? record.status} />}>
              <Facts record={record} t={t} />
              <p className="mt-4 text-sm">
                {t("Checked on {date}", { date: formatDate(record.checkedAt, locale) })}
                {current && ` · ${t("version {n}", { n: current.version })}`}
              </p>
            </Card>

            {issues.length > 0 && (
              <Card title={t("What the automatic checks found")}>
                <ul className="space-y-2 text-sm">
                  {issues.map((i, n) => (
                    <li key={n} className="break-words">
                      <strong>{i.severity === "error" ? t("Blocking") : t("Look at")}</strong> · <code>{i.field}</code>: {t(i.message)}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            <Card title={t("Requirements")}>
              <Values empty={t("Nothing recorded.")}>
                {record.requirements.map((r) => (
                  <Value key={r.id} status={<StatusTag status={r.status} />} title={r.summary} evidence={r.evidence}>
                    {r.applicantCategory} · {t(r.mandatory)}
                    {r.condition && ` · ${r.condition}`}
                    {r.value && <code className="mt-1 block break-words text-xs">{JSON.stringify(r.value)}</code>}
                  </Value>
                ))}
              </Values>
            </Card>
            <Card title={t("Fees")}>
              <Values empty={t("Nothing recorded.")}>
                {record.fees.map((f) => (
                  <Value
                    key={f.id}
                    status={<StatusTag status={f.status} />}
                    title={`${f.label}: ${f.amount === null ? t("not published or not found") : `${f.isMaximum ? `${t("up to")} ` : ""}${formatNumber(f.amount, locale)} ${f.currency} / ${t(f.period ?? "")}`}`}
                    evidence={f.evidence}
                  >
                    {f.feeCategory} · {f.academicYear ?? t("no academic year stated")} ·{" "}
                    {f.appliesToBulgarian === null ? t("unclear if it applies to Bulgarian citizens") : f.appliesToBulgarian ? t("applies to Bulgarian citizens") : t("doesn't apply to Bulgarian citizens")}
                    {f.note && <span className="block">{f.note}</span>}
                  </Value>
                ))}
              </Values>
            </Card>
            <Card title={t("Dates")}>
              <Values empty={t("Nothing recorded.")}>
                {record.dates.map((d) => (
                  <Value
                    key={d.id}
                    status={<StatusTag status={effectiveDateStatus(d, today)} />}
                    title={`${d.label}: ${d.date ? formatDate(d.date, locale) : t("no confirmed date")}`}
                    evidence={d.evidence}
                  >
                    {d.intake} · {d.academicYear} · {d.applicantCategory} · {[d.time, d.timezone].filter(Boolean).join(" ") || t("time and time zone not stated")}
                    {d.conflict && <strong className="block">{d.conflict}</strong>}
                    {d.note && <span className="block">{d.note}</span>}
                  </Value>
                ))}
              </Values>
            </Card>
            {record.unresolvedQuestions.length > 0 && (
              <Card title={t("Open questions")}>
                <ul className="list-disc space-y-2 pl-5">
                  {record.unresolvedQuestions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </Card>
            )}

            {current ? (
              <ReviewPanel
                key={`${current.id}-${current.status}`}
                programmeId={id}
                reviewId={current.id}
                status={current.status}
                admin={role === "admin"}
                own={userId === current.submitted_by || userId === current.created_by}
                blocked={errors > 0}
              />
            ) : (
              <p className="rounded-[18px] border border-line bg-background p-6">{t("This record is only in the published files. Send it to the review database with scripts/push-records.mjs to decide on it.")}</p>
            )}

            {reviews.length > 0 && (
              <Card title={t("Earlier decisions")}>
                <ul className="space-y-4">
                  {reviews.map((r) => (
                    <li key={r.id}>
                      <p className="font-semibold">
                        {t(decisions[r.decision] ?? r.decision)} · {t("version {n}", { n: versions.find((v) => v.id === r.record_id)?.version ?? "?" })} · {formatDate(r.created_at.slice(0, 10), locale)}
                      </p>
                      <p className="break-words">{r.reason}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </>
        );
      }}
    </AdminPage>
  );
}

function Card({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-[18px] border border-line bg-background p-5 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-bold">{title}</h2>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Values({ empty, children }: { empty: string; children: ReactNode[] }) {
  return children.length ? <ul className="divide-y divide-line">{children}</ul> : <p className="text-muted">{empty}</p>;
}

/** One value next to the words on the official page that support it. */
async function Value({ title, status, evidence, children }: { title: string; status: ReactNode; evidence: Evidence[]; children: ReactNode }) {
  const t = await getT();
  const locale = await getLocale();
  return (
    <li className="grid gap-4 py-5 first:pt-0 last:pb-0 md:grid-cols-2">
      <div className="min-w-0">
        {status}
        <p className="mt-2 break-words font-semibold">{title}</p>
        <div className="mt-1 text-sm text-muted">{children}</div>
      </div>
      <div className="min-w-0 space-y-3">
        {evidence.length === 0 && <p className="text-sm font-semibold text-plum">{t("No source.")}</p>}
        {evidence.map((e, i) => (
          <figure key={i} className="border-l-[3px] border-primary pl-3 text-sm">
            <blockquote className="break-words">“{e.excerpt}”</blockquote>
            <figcaption className="mt-1 text-muted">
              <a href={e.url} target="_blank" rel="noreferrer" className="break-words font-semibold text-primary underline underline-offset-2">
                {e.title}
              </a>{" "}
              · {e.tier <= 2 ? t("official source") : t("not an official source")} · {t("Checked on {date}", { date: formatDate(e.checkedAt, locale) })}
            </figcaption>
          </figure>
        ))}
      </div>
    </li>
  );
}

function Facts({ record: r, t }: { record: ProgrammeRecord; t: (key: string, vars?: Record<string, string | number>) => string }) {
  const facts: [string, ReactNode][] = [
    [t("Official title"), r.officialTitle],
    [t("Award"), r.award ?? t("Not verified yet")],
    [t("Teaching language"), r.teachingLanguages.join(", ") || t("Not verified yet")],
    [t("Length"), r.durationYears === null ? t("Not verified yet") : t("{n} years", { n: r.durationYears })],
    [t("Intake"), `${r.intake} (${r.academicYear})`],
    [t("Runs for this intake"), r.activeForIntake === null ? t("Not verified yet") : r.activeForIntake ? t("Yes") : t("No")],
    [t("Campus"), r.campus],
  ];
  return (
    <>
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {facts.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-muted">{k}</dt>
            <dd className="break-words font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
        <a href={r.programmeUrl} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">
          {t("Official programme page")}
        </a>
        <a href={r.admissionsUrl} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">
          {t("Official admissions page")}
        </a>
      </p>
    </>
  );
}
