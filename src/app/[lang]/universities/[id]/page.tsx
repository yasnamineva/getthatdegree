import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PhotoHero } from "@/components/photo-hero";
import { cityPhotos } from "@/lib/photos";
import Link from "@/components/link";
import { ShortlistButton } from "@/components/shortlist-button";
import { Button, Container, Notice, VerificationBadge } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta, universityIsForSearch } from "@/lib/seo";
import { money, tuitionText } from "@/lib/budget";
import { getUniversity, programmes, universities } from "@/lib/catalog";
import { costsMeta, livingCost } from "@/lib/costs";
import { getCountry } from "@/lib/countries";
import { getField } from "@/lib/fields";
import { feeRange } from "@/lib/finder";
import { byPopularity } from "@/lib/popularity";
import { formatDate } from "@/lib/format";
import { teachingLanguage } from "@/lib/matching";
import { routeFor } from "@/lib/routes";
import { scholarshipsAt } from "@/lib/scholarships";
import { NextDeadline } from "../../countries/[id]/next-deadline";

export function generateStaticParams() {
  return universities.map((u) => ({ id: u.id }));
}

const find = (id: string) => universities.find((u) => u.id === id);

// Sent as one finished page, with no loading placeholder, so the text is in the HTML for search engines too.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/universities/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = await getT();
  const university = find(id);
  if (!university) return { title: t("University") };
  return pageMeta(t, await getLocale(), `/universities/${id}`, t("{university}: programmes, fees and how to apply", { university: uniName(university.name, t) }), {
    description: t("Programmes we list at {university} in {city}, with fees and deadlines from official pages, living costs and how to apply.", { university: uniName(university.name, t), city: t(university.city) }),
    index: universityIsForSearch(id),
  });
}

export default async function UniversityPage({ params }: PageProps<"/[lang]/universities/[id]">) {
  const { id } = await params;
  if (!find(id)) notFound();
  const university = getUniversity(id);
  const t = await getT();
  const locale = await getLocale();
  const list = programmes.filter((p) => p.universityId === id).sort((a, b) => Number(Boolean(b.record)) - Number(Boolean(a.record)));
  const country = getCountry(university.country);
  const routes = [...new Set(list.map((p) => routeFor(p, university.country)))];
  const languages = [...new Set(list.flatMap((p) => (p.record && p.record.teachingLanguages.length === 0 ? [] : p.language.split(" / "))))];
  const range = feeRange(list);
  const eur = (n: number) => money(n, "EUR", locale);
  const living = livingCost(university.city, university.country);
  const funding = scholarshipsAt(id, university.country, [...new Set(list.map((p) => p.level))]).slice(0, 4);
  const officialFunding = [...new Set(list.map((p) => p.record?.scholarshipsUrl).filter((url) => typeof url === "string"))];
  const nearby = universities.filter((u) => u.country === university.country && u.id !== id).sort(byPopularity).slice(0, 6);

  const facts: [string, ReactNode][] = [
    [t("City"), t(university.city)],
    [t("Country"), country ? <Link key="c" href={`/countries/${country.id}`} className="text-primary underline underline-offset-2">{t(university.country)}</Link> : t(university.country)],
    [t("Programmes we list"), String(list.length)],
    [t("Teaching languages"), languages.length ? languages.map((l) => t(l)).join(", ") : t("Not verified yet")],
    [
      t("Yearly tuition, EU citizens"),
      !range ? t("Not verified yet") : range[1] === 0 ? t("No tuition fee") : range[0] === range[1] ? eur(range[0]) : t("{from} to {to}", { from: eur(range[0]), to: eur(range[1]) }),
    ],
  ];

  return (
    <>
      <PhotoHero photo={university.id} alt={t("Photo of {name}", { name: cityPhotos.has(university.id) ? t(university.city) : uniName(university.name, t) })} tall>
        <Link href="/universities" className="text-sm font-semibold text-muted hover:text-primary">← {t("All universities")}</Link>
        <p className="mt-10 text-lg text-muted">{t(university.city)}, {t(university.country)}</p>
        <h1 className="mt-2 max-w-3xl font-serif text-[34px] font-semibold leading-[1.15] md:text-[52px]">{uniName(university.name, t)}</h1>
        <div className="mt-7">
          <a href={university.website} target="_blank" rel="noreferrer" className="inline-flex min-h-[46px] items-center rounded-[18px] bg-primary px-6 py-2 font-semibold text-white hover:bg-primary-hover">
            {t("Official site")} ↗
          </a>
        </div>
      </PhotoHero>

      <Container className="grid grid-cols-1 gap-12 py-14 md:grid-cols-[minmax(0,1fr)_300px] md:py-20">
        <div className="min-w-0 space-y-14">
          <Section title={t("Programmes")}>
            <p className="mt-2 text-sm text-muted">{t("These are the programmes we list, not everything the university offers.")}</p>
            <ul className="mt-5 space-y-4">
              {list.map((p) => (
                <li key={p.id} className="rounded-[18px] border border-line p-5">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted">{t(getField(p.fieldId).label)} · {p.level === "master" ? t("Master") : t("Bachelor")}</span>
                    <VerificationBadge status={p.status} />
                  </div>
                  <h3 className="mt-2 font-serif text-lg font-bold leading-snug">
                    <Link href={`/programmes/${p.id}`} className="hover:text-primary">{programmeName(p, t)}</Link>
                  </h3>
                  <p className="mt-2 text-sm">
                    {teachingLanguage(p, t)} · {t("Tuition")}: {tuitionText(p, t, locale)}
                    <NextDeadline programmeId={p.id} />
                  </p>
                  <div className="mt-4"><ShortlistButton programmeId={p.id} compact /></div>
                </li>
              ))}
            </ul>
          </Section>

          <Section title={t("How to apply")}>
            <ul className="mt-5 space-y-5">
              {routes.map((r) => (
                <li key={r.id}>
                  <h3 className="font-semibold">{t(r.name)}</h3>
                  <p className="mt-1 leading-[1.6]">{t(r.description)}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">{t("Open a programme for its exact requirements, documents and dates.")}</p>
          </Section>

          <Section title={t("Living in {city}", { city: t(university.city) })}>
            <div className="mt-5 overflow-hidden rounded-[18px] border border-line">
              <p className="bg-sand px-5 py-4">
                <span className="font-serif text-2xl font-bold">{t("about {amount} a month", { amount: eur(living.monthly) })}</span>
              </p>
              <dl className="divide-y divide-line text-sm">
                {([["Rent", living.breakdown.rent], ["Food", living.breakdown.food], ["Transport", living.breakdown.transport], ["Other", living.breakdown.other]] as const).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-5 py-3">
                    <dt className="text-muted">{t(k)}</dt>
                    <dd className="font-semibold">{eur(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="mt-3 text-sm text-muted">
              {living.isFallback && `${t("We have no figure for this city, so this is our estimate for the whole country.")} `}
              {t("Our rough estimate for a careful student in shared housing, not an official figure. Last checked {date}.", { date: formatDate(costsMeta.lastVerified, locale) })}{" "}
              {living.source && <a href={living.source} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">{t("See the source")}</a>}
            </p>
            <div className="mt-5"><Button href="/money" variant="outline">{t("Work out your whole budget")}</Button></div>
          </Section>

          <Section title={t("Scholarships and funding")}>
            {officialFunding.length > 0 && (
              <ul className="mt-4 space-y-2">
                {officialFunding.map((url) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noreferrer" className="break-words font-semibold text-primary underline underline-offset-2">{t("The university's own scholarships page")} ↗</a>
                  </li>
                ))}
              </ul>
            )}
            {funding.length > 0 ? (
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {funding.map((s) => (
                  <li key={s.id} className="py-4">
                    <Link href={`/scholarships/${s.id}`} className="font-semibold hover:text-primary">{t(s.name)}</Link>
                    <p className="mt-1 text-sm">{t(s.who!)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-muted">{t("We haven't listed any funding for these programmes yet.")}</p>
            )}
            <p className="mt-4 text-sm">
              <Link href="/scholarships" className="font-semibold text-primary underline underline-offset-2">{t("All scholarships")}</Link>
            </p>
          </Section>
        </div>

        <aside className="space-y-6 md:sticky md:top-24 md:self-start">
          <dl className="divide-y divide-line overflow-hidden rounded-[18px] border border-line text-sm">
            {facts.map(([k, v]) => (
              <div key={k} className="px-4 py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="mt-0.5 font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <Notice>{t("We don't show rankings or star ratings. A high rank says little about whether a programme suits you.")}</Notice>
          {nearby.length > 0 && (
            <div>
              <h2 className="font-serif text-lg font-bold">{t("More universities: {country}", { country: t(university.country) })}</h2>
              <ul className="mt-2">
                {nearby.map((u) => (
                  <li key={u.id}>
                    <Link href={`/universities/${u.id}`} className="block py-1.5 text-sm hover:text-primary hover:underline">{uniName(u.name, t)}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </Container>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-serif text-2xl font-semibold md:text-[28px]">{title}</h2>
      {children}
    </section>
  );
}
