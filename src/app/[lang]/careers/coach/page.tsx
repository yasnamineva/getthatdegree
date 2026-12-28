import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { features } from "@/lib/features";
import { pageMeta } from "@/lib/seo";
import { Coach } from "./coach";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/careers/coach", t("Career coach"));
}

export default async function CoachPage() {
  if (!features.aiChat) redirect(`/${await getLocale()}/careers`);
  const t = await getT();
  return (
    <>
      <AppHero
        eyebrow={t("Career coach")}
        title={t("Think it through, out loud")}
        lead={t("An AI coach that knows our career data and your quiz results. It asks good questions, explains your matches and is honest about AI and jobs. You decide.")}
      />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <Coach />
        </Container>
      </section>
    </>
  );
}
