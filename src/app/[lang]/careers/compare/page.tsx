import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { CompareCareers } from "./compare-careers";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/careers/compare", t("Compare careers"));
}

export default async function CompareCareersPage() {
  const t = await getT();
  return (
    <>
      <AppHero eyebrow={t("Careers")} title={t("Compare careers side by side")} lead={t("Study route, demand, pay and how AI changes the work, for up to three careers.")} />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <Suspense fallback={<div className="h-[600px] animate-pulse rounded-[18px] bg-white/60" />}>
            <CompareCareers />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
