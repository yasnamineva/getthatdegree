import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { Departure } from "./departure";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/departure", t("Before you leave"));
}

export default async function DeparturePage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="students"
        eyebrow={t("Decide")}
        title={t("Before you leave")}
        lead={t("Everything between accepting a place and your first week there: visa, health cover, housing, registration and money, for your destination.")}
      />
      <Container className="py-14 md:py-20">
        <Departure />
      </Container>
    </>
  );
}
