import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import type { Metadata } from "next";
import { PhotoHero } from "@/components/photo-hero";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { Button, Container, VerificationBadge } from "@/components/ui";
import { getUniversity, programmesInCountry, withListedFees } from "@/lib/catalog";
import { countryFacts, getCountryById } from "@/lib/countries";
import { getField } from "@/lib/fields";
import { tuitionText } from "@/lib/budget";
import { guides, openRows } from "@/lib/guides";
import { formatDate } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { scholarshipsIn } from "@/lib/scholarships";
import { pageMeta } from "@/lib/seo";
import { teachingLanguage } from "@/lib/matching";
import { NextDeadline } from "./next-deadline";
import { englishLabels, formatRange, routeLabels } from "../format-range";

export function generateStaticParams() {
  return countryFacts.map((c) => ({ id: c.id }));
}

// Sent as one finished page, with no loading placeholder, so the text is in the HTML for search engines too.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/countries/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = await getT();
  const country = getCountryById(id);
  if (!country) return { title: t("Country") };
  const name = t(country.name);
  return pageMeta(t, await getLocale(), `/countries/${id}`, t("Studying in {country}: costs, dates and how to apply", { country: name }), {
    description: t("Tuition for EU citizens, living costs, teaching languages, when to apply and the programmes we list. Country: {country}.", { country: name }),
    index: true,
  });
}

export default async function CountryPage({ params }: PageProps<"/[lang]/countries/[id]">) {
  const { id } = await params;
  const country = getCountryById(id);
  if (!country) notFound();
  const t = await getT();
  const locale = await getLocale();
  const programmes = programmesInCountry(country.name);
  const funding = scholarshipsIn(country.name).filter((s) => country.name !== "United Kingdom" || s.basis !== "automatic");
  const competition = t(country.difficulty);
  const fees = withListedFees(country);
  const facts: [string, string][] = [
    [t("Tuition, EU/EEA citizens"), t("{range} per year", { range: formatRange(fees.tuitionEu, locale) })],
    [t("Tuition, non-EU citizens"), t("{range} per year", { range: formatRange(fees.tuitionNonEu, locale) })],
    [t("Living costs"), t("{range} per month", { range: formatRange(country.livingCostMonthly, locale) })],
    [t("Teaching languages"), country.instructionLanguages.map((l) => t(l)).join(", ")],
    [t("English-taught bachelor's"), t(englishLabels[country.englishTaughtBachelors])],
    [t("How to apply"), country.mainRoutes.map((r) => t(routeLabels[r] ?? r)).join(", ")],
    [t("When"), t(country.applicationWindow)],
    [t("Competition"), competition[0].toUpperCase() + competition.slice(1)],
  ];

  return (
    <>
      <PhotoHero photo={`country-${country.id}`}>
          <Link href="/countries" className="text-sm font-semibold text-muted hover:text-primary">
            ← {t("All countries")}
          </Link>
          <h1 className="mt-6 font-serif text-4xl font-semibold leading-tight md:text-[56px]">{t(country.name)}</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            {country.euEea ? t("EU/EEA country") : t("Outside the EU/EEA")} · {t(country.applicationWindow)}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button href={`/wizard?country=${encodeURIComponent(country.name)}`}>{t("Find my programmes here")}</Button>
          </div>
      </PhotoHero>

      <Container className="grid gap-12 py-14 md:grid-cols-[1fr_320px] md:py-20">
        <div className="space-y-12">
          <section>
            <h2 className="font-serif text-2xl font-bold">{t("What to know")}</h2>
            <ul className="mt-5 space-y-3">
              {country.keyFacts.map((f) => (
                <li key={f} className="flex gap-3 leading-relaxed text-foreground/85">
                  <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {t(f)}
                </li>
              ))}
            </ul>
          </section>

          {guides.filter((g) => g.closing?.country === country.name || (g.examDates && country.name === "Bulgaria") || openRows(g, programmes).some((r) => r.university.country === country.name)).map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}`} className="group block rounded-[18px] bg-sand p-6">
              <h2 className="font-serif text-xl font-bold group-hover:text-primary">{g.content[locale].title}</h2>
              <p className="mt-2 leading-[1.6]">{g.content[locale].summary}</p>
            </Link>
          ))}

          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-serif text-2xl font-bold">{t("Programmes in {country}", { country: t(country.name) })}</h2>
              <Link
                href={`/universities?view=programmes&country=${encodeURIComponent(country.name)}`}
                className="text-sm font-semibold text-primary hover:text-primary-hover"
              >
                {t("Filter in the directory")} →
              </Link>
            </div>
            {programmes.length === 0 ? (
              <p className="mt-5 text-muted">{t("No programmes in the catalogue yet.")}</p>
            ) : (
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {programmes.map((p) => {
                  const u = getUniversity(p.universityId);
                  return (
                    <li key={p.id} className="py-5">
                      <p className="text-sm text-muted">
                        {uniName(u.name, t)} · {t(getField(p.fieldId).label)}
                      </p>
                      <Link href={`/programmes/${p.id}`} className="mt-1 block hover:text-primary">
                        <h3 className="font-serif text-lg font-bold leading-snug">{programmeName(p, t)}</h3>
                      </Link>
                      <p className="mt-2 text-sm">
                        {teachingLanguage(p, t)} · {t("Tuition")}: {tuitionText(p, t, locale)}
                        <NextDeadline programmeId={p.id} />
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {funding.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl font-bold">{t("Scholarships and funding")}</h2>
              {country.name === "United Kingdom" && (
                <p className="mt-4"><Link href="/scholarships/uk-eu-discounts" className="font-semibold text-primary underline underline-offset-2">{t("Compare all UK universities with lower fees for EU students")}</Link></p>
              )}
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {funding.map((s) => (
                  <li key={s.id} className="py-4">
                    <Link href={`/scholarships/${s.id}`} className="font-semibold hover:text-primary">{t(s.name)}</Link>
                    <p className="mt-1 text-sm">{t(s.who!)}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-6 md:sticky md:top-24 md:self-start">
          <dl className="divide-y divide-line overflow-hidden rounded-[18px] border border-line text-sm">
            {facts.map(([k, v]) => (
              <div key={k} className="px-4 py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="mt-0.5">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="text-sm text-muted">
            <div className="flex flex-wrap items-center gap-3">
              <VerificationBadge status={country.status} />
              <span>{t("Last checked {date}", { date: formatDate(country.lastVerified, locale) })}</span>
            </div>
            <p className="mt-3">
              {t("Official source:")}{" "}
              <a href={country.sourceUrl} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">
                {country.sourceUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              </a>
            </p>
          </div>
        </aside>
      </Container>
    </>
  );
}
