import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { ScholarshipFinder } from "./scholarship-finder";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/scholarships", t("Scholarships"));
}

export default async function ScholarshipsPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="graduation"
        eyebrow={t("Money")}
        title={t("Scholarships & funding")}
        lead={t("Government, university and EU funding open to Bulgarian and other European students, matched to your profile.")}
      />
      <Container className="py-16 md:py-20">
        <ScholarshipFinder />
      </Container>
    </>
  );
}
