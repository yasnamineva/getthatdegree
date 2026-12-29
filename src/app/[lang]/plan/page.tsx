import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { Plan } from "./plan";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/plan", t("My plan"));
}

export default async function PlanPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="student-library-laptop" title={t("My plan")} lead={t("Your dates, programmes and scholarships on one page. It also opens without internet.")} />
      <Container className="py-10 md:py-14">
        <Plan />
      </Container>
    </>
  );
}
