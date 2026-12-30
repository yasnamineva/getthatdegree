import { uniName } from "@/lib/university-name";
import type { Metadata } from "next";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import Link from "@/components/link";
import { Suspense } from "react";
import { AppHero } from "@/components/hero";
import { Container, Notice } from "@/components/ui";
import { countries, programmes, universities } from "@/lib/catalog";
import { getCountry } from "@/lib/countries";
import { fields } from "@/lib/fields";
import { byPopularity } from "@/lib/popularity";
import { Finder } from "./finder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  // Filters live in the query string; every combination is this same page, so the canonical leaves them out.
  return pageMeta(t, await getLocale(), "/universities", t("Find a university or programme"));
}

const usedFields = new Set(programmes.map((p) => p.fieldId));
const fieldOptions = fields.filter((f) => usedFields.has(f.id)).map((f) => ({ id: f.id, label: f.label }));
// Labels are translated inside the client finder.

export default async function UniversitiesPage() {
  const t = await getT();
  const locale = await getLocale();
  const byName = [...countries].sort((a, b) => t(a).localeCompare(t(b), locale));
  return (
    <>
      <AppHero photo="landing-university" inset="campus-steps"
        title={t("Find a university or programme")}
        lead={t("{programmes} programmes at {universities} universities in {countries} countries. Free to search, shortlist and compare.", {
          programmes: programmes.length,
          universities: universities.length,
          countries: countries.length,
        })}
      />
      <section className="!bg-sand">
        <Container className="pb-12 md:pb-16">
          <Suspense fallback={<div role="status" aria-label={t("Loading")} className="h-[900px] animate-pulse rounded-[18px] bg-white/60" />}>
            <Finder countries={countries} fields={fieldOptions} />
          </Suspense>
          <div className="mt-10">
            <Notice>
              {t("We only show requirements, fees and dates that we found on official pages. For many programmes we haven't checked them yet, and we say so.")}
            </Notice>
          </div>
        </Container>
      </section>
      <Container className="py-14 md:py-20">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-serif text-2xl font-semibold md:text-[28px]">{t("Universities by country")}</h2>
          <Link href="/countries" className="font-semibold text-primary hover:text-primary-hover">
            {t("Compare countries")} →
          </Link>
        </div>
        <div className="mt-8 gap-x-10 sm:columns-2 lg:columns-3">
          {byName.map((name) => {
            const facts = getCountry(name);
            return (
              <section key={name} className="mb-9 break-inside-avoid border-t-2 border-primary pt-4">
                <h3 className="font-serif text-lg font-bold">
                  {facts ? <Link href={`/countries/${facts.id}`} className="hover:text-primary">{t(name)}</Link> : t(name)}
                </h3>
                <ul className="mt-2">
                  {universities.filter((u) => u.country === name).sort(byPopularity).map((u) => (
                    <li key={u.id}>
                      <Link href={`/universities/${u.id}`} className="block py-1.5 text-sm hover:text-primary hover:underline">{uniName(u.name, t)}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </Container>
    </>
  );
}
