import type { Metadata } from "next";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { Assessment } from "./assessment";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/discover/assessment", t("Interest assessment"));
}

export default async function AssessmentPage() {
  const t = await getT();
  return (
    <>
      <AppHero
        eyebrow={t("Discover")}
        title={t("Your interest assessment")}
        lead={t("About ten minutes. Your answers stay on this device until you finish.")}
      />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <Assessment />
        </Container>
      </section>
    </>
  );
}
