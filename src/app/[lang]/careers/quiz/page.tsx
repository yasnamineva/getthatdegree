import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { CareerQuiz } from "./career-quiz";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/careers/quiz", t("Career quiz"));
}

export default async function CareerQuizPage() {
  const t = await getT();
  return (
    <>
      <AppHero eyebrow={t("Careers")} title={t("What kind of work suits you?")} lead={t("Three quick questions about your values, how you like to work and how you want to study.")} />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <CareerQuiz />
        </Container>
      </section>
    </>
  );
}
