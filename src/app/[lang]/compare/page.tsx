import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { Compare } from "./compare";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/compare", t("Compare programmes"));
}

export default async function ComparePage() {
  const t = await getT();
  return (
    <>
      <AppHero
        eyebrow={t("Choose")}
        title={t("Compare side by side")}
        lead={t("Fit, requirements, costs, deadlines and the main thing to watch, for up to four programmes.")}
      />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <Suspense fallback={<div className="h-[600px] animate-pulse rounded-[18px] bg-white/60" />}>
            <Compare />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
