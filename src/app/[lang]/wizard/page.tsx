import type { Metadata } from "next";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { withListedFees } from "@/lib/catalog";
import { countryFacts } from "@/lib/countries";
import { Wizard } from "./wizard";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/wizard", t("University Wizard"));
}

export default async function WizardPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="students-talking"
        title={t("Find the universities that fit you")}
        lead={t("Eight short questions about your studies, destinations, budget and grades. You get a shortlist of programmes that fit, and the reasons why.")}
      />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <Suspense fallback={<div className="h-[560px] animate-pulse rounded-[18px] bg-white/60" />}>
            <Wizard fees={Object.fromEntries(countryFacts.map(withListedFees).map(({ name, tuitionEu, tuitionNonEu }) => [name, { tuitionEu, tuitionNonEu }]))} />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
