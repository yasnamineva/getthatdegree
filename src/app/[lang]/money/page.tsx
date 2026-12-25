import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import { Container, SectionHeading } from "@/components/ui";
import { money } from "@/lib/budget";
import { applicationFees } from "@/lib/costs";
import { BudgetCalculator } from "./budget-calculator";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/money", t("Budget calculator"));
}


export default async function MoneyPage() {
  const t = await getT();
  const locale = await getLocale();
  const eur = (n: number) => (n === 0 ? t("Free") : t("about {amount}", { amount: money(n, "EUR", locale) }));
  return (
    <>
      <AppHero photo="planner"
        eyebrow={t("Money")}
        title={t("What will it cost?")}
        lead={t("Compare tuition, living costs and one-off expenses across your shortlist, and see how they fit your family budget.")}
      />

      <Container className="py-16 md:py-20">
        <BudgetCalculator />
      </Container>

      <section className="bg-sand">
        <Container className="py-16 md:py-20">
          <SectionHeading
            title={t("Application and test fees")}
            lead={t("Typical one-off fees before you even start. Approximate, and often set in GBP or USD.")}
          />
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {applicationFees.map((f) => (
              <li key={f.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-sm">
                <span>
                  <a href={f.url} target="_blank" rel="noreferrer" className="prose-link font-semibold">
                    {t(f.label)}
                  </a>
                  <span className="block text-muted">{t(f.note)}</span>
                </span>
                <span className="shrink-0 font-serif font-bold">{eur(f.amount)}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
