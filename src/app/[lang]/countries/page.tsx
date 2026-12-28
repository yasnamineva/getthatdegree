import type { Metadata } from "next";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import Link from "@/components/link";
import { Photo } from "@/components/photo";
import { AppHero } from "@/components/hero";
import { Container, Notice, SectionHeading } from "@/components/ui";
import { motion } from "@/lib/motion";
import { programmesInCountry } from "@/lib/catalog";
import { countriesByRegion } from "@/lib/countries";
import { englishLabels, formatRange } from "./format-range";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/countries", t("Countries"));
}

const groups = [
  { title: "Bulgaria", lead: "Study at home, in Bulgarian or English.", countries: countriesByRegion.bulgaria },
  { title: "Europe", lead: "EU tuition rights in most countries, plus the UK and Switzerland.", countries: countriesByRegion.europe },
  { title: "Beyond Europe", lead: "Higher costs, different systems and more scholarships to look for.", countries: countriesByRegion.global },
];

export default async function CountriesPage() {
  const t = await getT();
  const locale = await getLocale();
  return (
    <>
      <AppHero photo="graduation"
        eyebrow={t("Destinations")}
        title={t("Where could you study?")}
        lead={t("Compare where to study: tuition, living costs, how to apply and how competitive it is.")}
      />
      <Container className="space-y-16 py-14 md:py-20">
        <Notice>
          {t("Figures are rounded, approximate ranges for orientation and have not yet been verified. Always confirm on the official source linked on each country page.")}
        </Notice>
        {groups.map((g) => (
          <section key={g.title}>
            <SectionHeading title={t(g.title)} lead={t(g.lead)} />
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {g.countries.map((c) => {
                const count = programmesInCountry(c.name).length;
                return (
                  <li key={c.id} {...motion("fold")}>
                    <Link
                      href={`/countries/${c.id}`}
                      className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-line bg-white transition-shadow hover:shadow-soft"
                    >
                      <Photo id={`country-${c.id}`} className="zoom h-48" />
                      <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-serif text-2xl font-bold group-hover:text-primary-hover">{t(c.name)}</h3>
                      <p className="mt-1 text-sm text-plum first-letter:uppercase">{t(c.difficulty)}</p>
                      <dl className="mt-5 space-y-2 text-sm">
                        <div className="flex justify-between gap-4">
                          <dt className="text-muted">{t("Tuition (EU)")}</dt>
                          <dd>{t("{range}/yr", { range: formatRange(c.tuitionEu, locale) })}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="text-muted">{t("Living")}</dt>
                          <dd>{t("{range}/mo", { range: formatRange(c.livingCostMonthly, locale) })}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="text-muted">{t("English bachelor's")}</dt>
                          <dd>{t(englishLabels[c.englishTaughtBachelors])}</dd>
                        </div>
                      </dl>
                      <p className="mt-auto pt-5 text-sm font-semibold text-primary">
                        {count === 1 ? t("1 programme in the catalogue") : t("{n} programmes in the catalogue", { n: count })} →
                      </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
