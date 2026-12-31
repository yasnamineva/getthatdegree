import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ChecklistExercise, InterviewExercise, LetterExercise } from "@/components/guide-exercise";
import Link from "@/components/link";
import { RemindMe } from "@/components/remind-me";
import { calendarEntry } from "@/lib/calendar";
import { PhotoHero } from "@/components/photo-hero";
import { Container } from "@/components/ui";
import type { GuideExample } from "@/data/guides/types";
import { getLocale, getT } from "@/i18n/server";
import { ExamDates } from "./exam-dates";
import { getUniversity, programmes } from "@/lib/catalog";
import { getCountry } from "@/lib/countries";
import { formatDate } from "@/lib/format";
import { money, tuitionText } from "@/lib/budget";
import { comparedProgrammes, getGuide, guides, guidesFor, openRows, programmesAsking, programmesClosing } from "@/lib/guides";
import { scholarshipsWithPage } from "@/lib/scholarships";
import { pageMeta, siteUrl } from "@/lib/seo";
import { siteName } from "@/lib/site";
import { today } from "@/lib/today";

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

// Sent as one finished page, with no loading placeholder, so the text is in the HTML for search engines too.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  const t = await getT();
  const locale = await getLocale();
  if (!guide) return { title: t("Application guides") };
  const text = guide.content[locale];
  return pageMeta(t, locale, `/guides/${slug}`, text.searchTitle, { description: text.description, index: true });
}

const SHOWN = 12;
const countryId = (name: string) => getCountry(name)!.id;

export default async function GuidePage({ params }: PageProps<"/[lang]/guides/[slug]">) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const t = await getT();
  const locale = await getLocale();
  const g = guide.content[locale];
  const needs = programmesAsking(guide, programmes);
  // One per university first, so the list shows how much the rules differ.
  const seen = new Set<string>();
  const shown = needs.filter(({ programme }) => !seen.has(programme.universityId) && seen.add(programme.universityId)).slice(0, SHOWN);
  const funding = scholarshipsWithPage.filter((s) => guidesFor(s).includes(guide)).slice(0, 6);
  const closing = programmesClosing(guide, programmes);
  const open = guide.openAfter ? openRows(guide, programmes, await today()) : [];
  const compared = comparedProgrammes(guide, programmes);
  const comparedCountries = [...new Set(compared.map((c) => c.country))];
  const comparedFees = compared.flatMap((c) => c.programme.tuitionEurPerYear ?? []);
  const openProgrammes = new Set(open.flatMap((r) => r.programmes.map((p) => p.id))).size;
  const openCountries = new Set(open.map((r) => r.university.country)).size;
  const months = [...new Set(open.map((r) => r.date.slice(0, 7)))];
  const monthName = (m: string) => new Intl.DateTimeFormat(locale === "bg" ? "bg-BG" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`));
  const later = guides.find((x) => x.openAfter);
  const others = guides.filter((x) => x !== guide);
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.description,
    inLanguage: locale,
    dateModified: guide.updated,
    mainEntityOfPage: `${siteUrl}/${locale}/guides/${guide.slug}`,
    image: `${siteUrl}/photos/${guide.photo}.webp`,
    author: { "@type": "Organization", name: siteName, url: siteUrl },
    publisher: { "@type": "Organization", name: siteName, url: siteUrl },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }} />
      <PhotoHero photo={guide.photo}>
        <Link href="/guides" className="text-sm font-semibold text-muted hover:text-primary">← {t("Application guides")}</Link>
        <h1 className="mt-6 font-serif text-3xl font-semibold leading-tight md:text-[46px]">{g.title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-[1.6]">{g.lead}</p>
        <p className="mt-5 text-sm text-muted">{t("Updated {date}", { date: formatDate(guide.updated, locale) })}</p>
      </PhotoHero>

      <Container className="grid grid-cols-1 gap-12 py-14 md:grid-cols-[minmax(0,1fr)_280px] md:py-20">
        <article className="min-w-0 space-y-14">
          {guide.examDates && <ExamDates />}
          {guide.closing && closing.length > 0 && (
            <Section title={t("{n} programmes that close on {date}", { n: closing.length, date: formatDate(guide.closing.date, locale) })} id="closing">
              <p className="mt-3 text-muted">{t("From the official pages of programmes in our catalogue. There may be others, so check the page of any programme you like.")}</p>
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {closing.map(({ programme, selection, source, next, deadline }) => (
                  <li key={programme.id} className="py-5">
                    <Link href={`/programmes/${programme.id}`} className="text-lg font-semibold hover:text-primary">{programmeName(programme, t)}, {uniName(getUniversity(programme.universityId).name, t)}</Link>
                    <p className="mt-1 leading-[1.6]">{t(selection.summary)}</p>
                    {next.length > 0 && (
                      <dl className="mt-2 text-[15px] leading-[1.6]">
                        {next.map((d) => (
                          <div key={d.id} className="flex flex-wrap gap-x-2"><dt className="font-semibold">{formatDate(d.date, locale)}:</dt><dd>{t(d.label)}</dd></div>
                        ))}
                      </dl>
                    )}
                    <p className="mt-2 text-sm text-muted">
                      <a href={source.url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">{t("Official page")} ↗</a> · {t("checked {date}", { date: formatDate(source.checkedAt, locale) })}
                    </p>
                    <div className="mt-2"><RemindMe small entry={calendarEntry(deadline, t, locale)} /></div>
                  </li>
                ))}
              </ul>
              <p className="mt-5"><Link href={`/countries/${countryId(guide.closing.country)}`} className="font-semibold text-primary underline underline-offset-2">{t("All our programmes in {country}", { country: t(guide.closing.country) })}</Link></p>
              {later && <p className="mt-3"><Link href={`/guides/${later.slug}`} className="font-semibold text-primary underline underline-offset-2">{later.content[locale].title}</Link></p>}
            </Section>
          )}
          {open.length > 0 && (
            <Section title={t("{n} programmes in {countries} countries, by deadline", { n: openProgrammes, countries: openCountries })} id="open">
              <p className="mt-3 text-muted">{t("From the official pages of programmes in our catalogue. There may be others, so check the page of any programme you like.")}</p>
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                {months.map((m) => <a key={m} href={`#m-${m}`} className="font-semibold text-primary underline underline-offset-2 first-letter:uppercase">{monthName(m)}</a>)}
              </p>
              {months.map((m) => (
                <section key={m} id={`m-${m}`} className="scroll-mt-28">
                  <h3 className="mt-10 text-xl font-semibold first-letter:uppercase">{monthName(m)}</h3>
                  <ul className="mt-3 divide-y divide-line border-y border-line">
                    {open.filter((r) => r.date.startsWith(m)).map((r) => (
                      <li key={`${r.date}-${r.university.id}-${r.label}-${r.applicants}`} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[130px_minmax(0,1fr)]">
                        <p className="font-semibold">{formatDate(r.date, locale)}</p>
                        <div className="min-w-0">
                          <p><Link href={`/universities/${r.university.id}`} className="font-semibold hover:text-primary">{uniName(r.university.name, t)}</Link>, {t(r.university.country)}</p>
                          <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 leading-[1.5]">
                            {r.programmes.map((p) => <li key={p.id}><Link href={`/programmes/${p.id}`} className="text-primary underline underline-offset-2">{t(p.name)}</Link></li>)}
                          </ul>
                          <p className="mt-1.5 text-sm text-muted">
                            {t(r.label)} · {t(r.applicants)} · <a href={r.source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-primary">{t("Official page")} ↗</a>, {t("checked {date}", { date: formatDate(r.source.checkedAt, locale) })}
                          </p>
                          <div className="mt-2"><RemindMe small entry={calendarEntry(r.deadline, t, locale, r.programmes.map((p) => p.id))} /></div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <p className="mt-6"><Link href="/universities?view=programmes&deadline=open" className="font-semibold text-primary underline underline-offset-2">{t("Search all programmes with an open deadline")}</Link></p>
            </Section>
          )}
          {compared.length > 0 && (
            <Section title={t("{n} programmes in {countries} countries, by price", { n: compared.length, countries: comparedCountries.length })} id="compared">
              <p className="mt-4 text-lg leading-[1.7]">{t("The yearly fee goes from {from} to {to}. The lowest one is a maximum that depends on family income.", { from: money(Math.min(...comparedFees), "EUR", locale), to: money(Math.max(...comparedFees), "EUR", locale) })}</p>
              <p className="mt-3 text-muted">{t("From the official pages of programmes in our catalogue. There may be others, so check the page of any programme you like.")}</p>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {compared.map(({ programme: p, country, how, dates, source }) => (
                  <li key={p.id} className="py-6">
                    <h3 className="text-xl font-semibold leading-snug"><Link href={`/programmes/${p.id}`} className="hover:text-primary">{programmeName(p, t)}, {uniName(getUniversity(p.universityId).name, t)}</Link></h3>
                    <p className="mt-1 text-[15px] text-muted">{t(country)} · {t("{n} years", { n: p.durationYears })}</p>
                    <p className="mt-2 font-semibold text-primary">{tuitionText(p, t, locale)}</p>
                    {how.map((r) => <p key={r.id} className="mt-2 leading-[1.6]">{t(r.summary)}</p>)}
                    {dates.length > 0 && (
                      <ul className="mt-3 space-y-2 text-[15px] leading-[1.6]">
                        {dates.map((d) => (
                          <li key={d.id} className="flex flex-wrap items-baseline gap-x-3">
                            <span><strong>{formatDate(d.date, locale)}:</strong> {t(d.label)}</span>
                            <RemindMe small entry={calendarEntry(d, t, locale)} />
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-2 text-sm text-muted">
                      <a href={source.url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">{t("Official page")} ↗</a> · {t("checked {date}", { date: formatDate(source.checkedAt, locale) })}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-6"><Link href={`/discover/fields/${guide.compares}`} className="font-semibold text-primary underline underline-offset-2">{t("All programmes in this field, including the ones in Bulgarian")}</Link></p>
              <p className="mt-3"><Link href="/score" className="font-semibold text-primary underline underline-offset-2">{t("Work out your admission score")}</Link></p>
            </Section>
          )}
          {g.sections.map((s) => (
            <Section key={s.heading} title={s.heading}>
              {s.text?.map((p) => <p key={p} className="mt-4 text-lg leading-[1.7]">{p}</p>)}
              {s.list && (
                <ul className="mt-4 space-y-2.5 text-lg leading-[1.6]">
                  {s.list.map((x) => (
                    <li key={x} className="flex gap-3">
                      <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span className="min-w-0">{x}</span>
                    </li>
                  ))}
                </ul>
              )}
              {s.source && <p className="mt-3 text-sm text-muted">{t("Source")}: <a href={s.source.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">{s.source.label} ↗</a></p>}
            </Section>
          ))}

          {g.example && <Section title={t("Example")} id="example">
            <p className="mt-4 rounded-[18px] bg-sand px-5 py-4 text-sm">{g.example.intro}</p>
            <div className="mt-6 space-y-8">
              {g.example.weak && <Example x={g.example.weak} />}
              <Example x={g.example.good} strong />
            </div>
          </Section>}

          <section id="exercise" className="scroll-mt-28 rounded-[26px] bg-sand p-6 md:p-8">
            <p className="text-sm font-semibold text-plum">{t("Exercise")}</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold md:text-[28px]">{g.exercise.heading}</h2>
            <p className="mt-3 leading-[1.7]">{g.exercise.text}</p>
            {guide.exercise.kind === "letter" ? (
              <LetterExercise kind={guide.exercise.letter} />
            ) : guide.exercise.kind === "checklist" ? (
              <ChecklistExercise items={guide.exercise.items} href={guide.exercise.href} />
            ) : (
              <InterviewExercise />
            )}
          </section>

          <Section title={t("Common mistakes")}>
            <ul className="mt-4 space-y-2.5 text-lg leading-[1.6]">
              {g.mistakes.map((m) => (
                <li key={m} className="flex gap-3">
                  <span aria-hidden className="font-bold text-primary">×</span>
                  <span className="min-w-0">{m}</span>
                </li>
              ))}
            </ul>
          </Section>

          {shown.length > 0 && (
            <Section title={t("What real programmes ask for")} id="programmes">
              <p className="mt-3 text-muted">{t("From the official pages of programmes in our catalogue. {n} of them ask for this.", { n: needs.length })}</p>
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {shown.map(({ programme, requirement }) => (
                  <li key={programme.id} className="py-4">
                    <Link href={`/programmes/${programme.id}`} className="font-semibold hover:text-primary">{programmeName(programme, t)}, {uniName(getUniversity(programme.universityId).name, t)}</Link>
                    <p className="mt-1 leading-[1.6]">{t(requirement.summary)}</p>
                    <p className="mt-1 text-sm text-muted">
                      <a href={requirement.evidence[0].url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">{t("Official page")} ↗</a> · {t("checked {date}", { date: formatDate(requirement.evidence[0].checkedAt, locale) })}
                    </p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {funding.length > 0 && (
            <Section title={t("Scholarships that ask for it")}>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {funding.map((s) => (
                  <li key={s.id} className="rounded-[18px] border border-line p-4"><Link href={`/scholarships/${s.id}`} className="font-semibold hover:text-primary">{t(s.name)}</Link></li>
                ))}
              </ul>
            </Section>
          )}
        </article>

        <aside className="space-y-8 md:sticky md:top-24 md:self-start">
          <nav aria-label={t("On this page")}>
            <h2 className="font-serif text-lg font-bold">{t("On this page")}</h2>
            <ul className="mt-3 space-y-2 text-sm font-semibold text-primary">
              {guide.examDates && (
                <>
                  <li><a href="#maturas" className="hover:text-primary-hover">{t("Matura dates in 2027")}</a></li>
                  <li><a href="#by-month" className="hover:text-primary-hover">{t("Entrance exams by month")}</a></li>
                  <li><a href="#by-university" className="hover:text-primary-hover">{t("Entrance exam dates by university")}</a></li>
                  <li><a href="#not-announced" className="hover:text-primary-hover">{t("Not announced for 2027 yet")}</a></li>
                </>
              )}
              {open.length > 0 && <li><a href="#open" className="hover:text-primary-hover">{t("Programmes and dates")}</a></li>}
              {compared.length > 0 && <li><a href="#compared" className="hover:text-primary-hover">{t("Programmes and dates")}</a></li>}
              {closing.length > 0 && <li><a href="#closing" className="hover:text-primary-hover">{t("Programmes and dates")}</a></li>}
              {g.example && <li><a href="#example" className="hover:text-primary-hover">{t("Example")}</a></li>}
              <li><a href="#exercise" className="hover:text-primary-hover">{t("Exercise")}</a></li>
              {shown.length > 0 && <li><a href="#programmes" className="hover:text-primary-hover">{t("What real programmes ask for")}</a></li>}
            </ul>
          </nav>
          <div>
            <h2 className="font-serif text-lg font-bold">{t("Other guides")}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {others.map((x) => <li key={x.slug}><Link href={`/guides/${x.slug}`} className="font-semibold text-primary hover:text-primary-hover">{x.content[locale].title}</Link></li>)}
            </ul>
          </div>
        </aside>
      </Container>
    </>
  );
}

function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="font-serif text-2xl font-semibold md:text-[28px]">{title}</h2>
      {children}
    </section>
  );
}

function Example({ x, strong = false }: { x: GuideExample["good"]; strong?: boolean }) {
  return (
    <div>
      <h3 className="font-serif text-xl font-bold">{x.label}</h3>
      <div lang="en" className={`mt-3 whitespace-pre-line rounded-[18px] border bg-background p-5 leading-[1.7] md:p-6 ${strong ? "border-primary" : "border-line"}`}>{x.text}</div>
      <ul className="mt-4 space-y-2">
        {x.notes.map((n) => (
          <li key={n} className="flex gap-3 leading-[1.6]">
            <span aria-hidden className={`font-bold ${strong ? "text-primary" : "text-muted"}`}>{strong ? "✓" : "×"}</span>
            <span className="min-w-0">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
