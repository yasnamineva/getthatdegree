import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import Link from "@/components/link";
import { PageHero } from "@/components/hero";
import { Button, Container, CtaBand, Notice, SectionHeading } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { caseloadRow, riskLabels } from "@/lib/caseload";
import { demoStudents } from "@/lib/caseload-demo";
import { formatDate } from "@/lib/format";
import { pageMeta } from "@/lib/seo";
import { supabaseConfigured } from "@/lib/supabase/env";
import { asks, counsellorSees, dataRows, faqs, gets, studentSees, weeks } from "./content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/schools", t("Free university planning pilot for schools"));
}

// A fixed day keeps the example the same in every build.
const exampleDate = "2026-12-01";

export default async function SchoolsPage() {
  const t = await getT();
  const locale = await getLocale();
  const example = demoStudents(Date.parse(`${exampleDate}T12:00:00Z`))
    .slice(0, 5)
    .map((s) => ({ ...s, row: caseloadRow(s.state, s.updatedAt, exampleDate) }));

  return (
    <>
      <PageHero photo="school" title={t("GetThatDegree for schools")} lead={t("Students plan their university applications in one place, and their counsellor sees in time who needs help. Free for schools.")} />

      <Container className="py-14 md:py-20">
        <div className="flex flex-wrap gap-4">
          <Button href="/counsellor?demo=1">{t("Try the example dashboard")}</Button>
          <Button href="/counsellor" variant="outline">
            {t("Create your school or sign in")}
          </Button>
        </div>
        <div className="mt-8 max-w-3xl">
          <Notice>
            {t("We are looking for our first pilot schools. No school uses GetThatDegree yet, so we have no results to show you.")}
            {!supabaseConfigured && ` ${t("School accounts aren't open yet. The example dashboard and the student tools already work.")}`}
          </Notice>
        </div>

        <div className="mt-16">
          <SectionHeading title={t("What the school gets for free")} />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {gets.map((g) => (
              <li key={g.title} className="rounded-[18px] border border-line p-6">
                <Icon name={g.icon} className="h-7 w-7 text-primary" />
                <h3 className="mt-4 text-lg font-bold">{t(g.title)}</h3>
                <p className="mt-2 leading-[1.6] text-muted">{t(g.text)}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <section className="!bg-sand">
        <Container className="py-14 md:py-20">
          <SectionHeading title={t("Who sees what")} />
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <SeesList title={t("The counsellor")} items={counsellorSees.map((x) => t(x))} />
            <SeesList title={t("The student")} items={studentSees.map((x) => t(x))} />
          </div>

          <h3 id="example" className="mt-14 text-xl font-bold">
            {t("Example: part of a counsellor's list")}
          </h3>
          <p className="mt-2 max-w-2xl text-muted">{t("The students are made up. This is what the list would show on {date}.", { date: formatDate(exampleDate, locale) })}</p>
          <div className="mt-5 overflow-x-auto rounded-[18px] border border-line bg-white" tabIndex={0} role="region" aria-labelledby="example">
            <table className="w-full min-w-[640px] text-left">
              <thead className="text-sm text-muted">
                <tr className="border-b border-line">
                  <th className="px-5 py-3 font-semibold">{t("Student")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Class")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Applications")}</th>
                  <th className="px-5 py-3 font-semibold">{t("Status")}</th>
                </tr>
              </thead>
              <tbody>
                {example.map((s) => (
                  <tr key={s.id} className="border-b border-line align-top last:border-0">
                    <td className="px-5 py-3.5 font-semibold">{s.name}</td>
                    <td className="px-3 py-3.5">{s.classLabel}</td>
                    <td className="px-3 py-3.5">
                      {s.row.applications} · {t("{n} submitted", { n: s.row.submitted })}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold">{t(riskLabels[s.row.risk])}</span>
                      {s.row.reasons[0] && <span className="block text-sm text-muted">{t(s.row.reasons[0].key, s.row.reasons[0].vars)}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4">
            <Link href="/counsellor?demo=1" className="font-semibold text-primary hover:underline">
              {t("Open the whole example")} →
            </Link>
          </p>
        </Container>
      </section>

      <Container className="py-14 md:py-20">
        <SectionHeading title={t("What a pilot looks like")} lead={t("Ten weeks with one or two classes. You can stop at any point.")} />
        <ol className="mt-8 border-t border-line">
          {weeks.map((w) => (
            <li key={w.when} className="grid gap-x-8 gap-y-1 border-b border-line py-5 md:grid-cols-[180px_240px_minmax(0,1fr)]">
              <span className="font-semibold text-primary">{t(w.when)}</span>
              <h3 className="text-lg font-bold">{t(w.title)}</h3>
              <p className="leading-[1.6] text-muted">{t(w.text)}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16">
          <SectionHeading title={t("What we ask from the school")} />
          <ul className="mt-6 grid gap-x-10 gap-y-3 md:grid-cols-2">
            {asks.map((a) => (
              <Tick key={a}>{t(a)}</Tick>
            ))}
          </ul>
        </div>
      </Container>

      <section className="!bg-sand">
        <Container className="py-14 md:py-20">
          <SectionHeading title={t("What data is shared, and with whom")} lead={t("Students share their plan with the school only if they enter the school code themselves.")} />
          <dl className="mt-8 divide-y divide-line rounded-[18px] border border-line bg-white">
            {dataRows.map((r) => (
              <div key={r.what} className="grid gap-x-8 gap-y-2 p-5 md:grid-cols-3">
                <dt className="font-bold">{t(r.what)}</dt>
                <dd>{t(r.who)}</dd>
                <dd className="text-muted">{t(r.note)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5">
            <Link href="/privacy" className="font-semibold text-primary hover:underline">
              {t("Privacy Policy")} →
            </Link>
          </p>
        </Container>
      </section>

      <Container className="py-14 md:py-20">
        <SectionHeading title={t("Questions schools may have")} />
        <div className="mt-6 max-w-3xl divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="cursor-pointer text-lg font-bold hover:text-primary">{t(f.q)}</summary>
              <p className="mt-3 leading-[1.7] text-muted">{t(f.a)}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 max-w-3xl leading-[1.7]">
          {t("Want to try it with a class?")}{" "}
          <Link href="/contact" className="font-semibold text-primary underline underline-offset-2">{t("Write to us")}</Link>
        </p>
      </Container>

      <CtaBand
        title={t("See it before you decide")}
        actions={[
          { label: t("Try the example dashboard"), href: "/counsellor?demo=1" },
          { label: t("Who pays us"), href: "/independence" },
        ]}
      />
    </>
  );
}

function SeesList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-xl font-bold">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((x) => (
          <Tick key={x}>{x}</Tick>
        ))}
      </ul>
    </div>
  );
}

function Tick({ children }: { children: string }) {
  return (
    <li className="flex gap-3 leading-[1.6]">
      <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <span>{children}</span>
    </li>
  );
}
