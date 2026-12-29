import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AppHero } from "@/components/hero";
import { ArrowIcon, Button, Container, VerificationBadge } from "@/components/ui";
import { getUniversity, languageTestName } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { getPrepTest, kindLabels, prepTests, programmesAccepting } from "@/lib/test-prep";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return prepTests.map((t) => ({ id: t.id }));
}

// Sent as one finished page, with no loading placeholder, so the text is in the HTML for search engines too.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/tests/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = await getT();
  const test = getPrepTest(id);
  return pageMeta(t, await getLocale(), `/tests/${id}`, test ? t("{test}: format, scores and how to prepare", { test: test.name }) : t("Test"), { description: test && t(test.measures), index: Boolean(test) });
}

export default async function TestPage({ params }: PageProps<"/[lang]/tests/[id]">) {
  const { id } = await params;
  const test = getPrepTest(id);
  if (!test) notFound();
  const accepting = programmesAccepting(test);
  const t = await getT();
  const locale = await getLocale();
  const facts: { label: string; value: ReactNode }[] = [
    { label: t("Duration"), value: t(test.duration) },
    { label: t("Scoring"), value: t(test.scale) },
    {
      label: t("Fee"),
      value: test.costEur ? `≈ €${test.costEur}${test.costNote ? ` (${t(test.costNote)})` : ""}` : test.costNote ? t(test.costNote) : t("See official site"),
    },
    { label: t("Results"), value: t(test.resultsNote) },
    { label: t("Validity"), value: t(test.validity) },
    { label: t("Book ahead"), value: t("About {n} weeks before your preferred date", { n: Math.round(test.bookAheadDays / 7) }) },
  ];

  return (
    <>
      <AppHero photo={test.language ? "student-writing" : "exam-writing"} eyebrow={`${t("Test Prep")} · ${t(test.language ?? kindLabels[test.kind])}`} title={test.name} lead={t(test.measures)}>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={test.officialUrl}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex h-[46px] items-center gap-1 rounded-full bg-primary px-6 font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            {t("Official site")}
            <ArrowIcon className="h-[22px] w-[22px] -rotate-45 transition-transform group-hover:translate-x-0.5" />
          </a>
          <Link href="/tests" className="inline-flex h-[46px] items-center rounded-full border border-control bg-white px-6 font-semibold transition-colors hover:border-primary hover:text-primary">
            {t("All tests")}
          </Link>
        </div>
      </AppHero>

      <section className="!bg-sand">
        <Container className="grid gap-8 py-12 md:py-16 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <div className="rounded-[18px] border border-line bg-background p-6 shadow-soft sm:p-8">
              <h2 className="font-serif text-2xl font-bold">{t("At a glance")}</h2>
              <dl className="mt-6 grid gap-6 sm:grid-cols-2">
                {facts.map((f) => (
                  <div key={f.label} className="border-t border-line pt-3">
                    <dt className="text-[15px] text-muted">{f.label}</dt>
                    <dd className="mt-0.5 font-semibold leading-[1.5]">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-[18px] border border-line bg-background p-6 shadow-soft sm:p-8">
              <h2 className="font-serif text-2xl font-bold">{t("Format")}</h2>
              <p className="mt-3 leading-[1.6]">{t(test.format)}</p>
              <h2 className="mt-8 font-serif text-2xl font-bold">{t("Who asks for it")}</h2>
              <p className="mt-3 leading-[1.6]">{t(test.usedFor)}</p>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="navy-band rounded-[18px] p-6 text-white shadow-soft">
              <h2 className="text-xl font-semibold">
                {t("In Bulgaria")}
              </h2>
              <p className="mt-3 text-sm leading-[1.6] text-white/85">{t(test.inBulgaria)}</p>
            </div>
            <div className="rounded-[18px] border border-line bg-background p-6 text-sm">
              <VerificationBadge status={test.status} />
              <p className="mt-3 text-muted">
                {t("Checked {date}. Fees, formats and accepted versions change: confirm on the official site before booking.", {
                  date: formatDate(test.lastVerified, locale),
                })}
              </p>
            </div>
            <Button href="/tests" variant="solid">
              {t("Plan my score")}
            </Button>
          </aside>
        </Container>
      </section>

      <section>
        <Container className="py-16 md:py-20">
          <h2 className="font-serif text-[28px] font-semibold leading-[1.4] text-primary md:text-[36px]">{t("Programmes that accept it")}</h2>
          <p className="mt-2 font-bold tracking-[0.05em]">
            {accepting.length ? t("{n} in our catalogue", { n: accepting.length }) : t("None in our catalogue so far")}
          </p>
          {accepting.length > 0 && (
            <ul className="mt-8 divide-y divide-line overflow-hidden rounded-[18px] border border-line">
              {accepting.map((p) => {
                const u = getUniversity(p.universityId);
                const req = test.languageTestId ? p.entry?.languageTests?.find((r) => r.test === test.languageTestId) : undefined;
                const others = test.languageTestId
                  ? p.entry?.languageTests?.filter((r) => r.test !== test.languageTestId).map((r) => `${languageTestName(r.test)} ${r.min}`)
                  : undefined;
                return (
                  <li key={p.id}>
                    <Link href={`/programmes/${p.id}`} className="group grid gap-2 px-6 py-4 transition-colors hover:bg-sand/60 sm:grid-cols-[1fr_auto] sm:items-center">
                      <span className="min-w-0">
                        <span className="block font-semibold transition-colors group-hover:text-primary-hover">{programmeName(p, t)}</span>
                        <span className="block truncate text-sm text-muted">
                          {uniName(u.name, t)} · {u.country}
                          {others?.length ? ` · ${t("also {tests}", { tests: others.join(", ") })}` : ""}
                        </span>
                      </span>
                      <span className="text-sm sm:text-right">
                        {req ? (
                          <>
                            <span className="text-xs text-muted">{t("Minimum")}</span>
                            <span className="block font-serif text-xl font-bold text-primary">{req.min}</span>
                          </>
                        ) : (
                          <span className="text-muted">{t(p.entry?.admissionTests?.find((a) => test.match?.test(a)) ?? "")}</span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-6 text-sm text-muted">{t("Only programmes with a sourced requirement are listed. Check the minimum score, including each part of the test, on the official page.")}</p>
        </Container>
      </section>
    </>
  );
}
