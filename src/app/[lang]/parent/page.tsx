import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { ParentView } from "./parent-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/parent", t("Parent view"));
}

export default async function ParentPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="meeting" eyebrow={t("For parents")} title={t("Follow your child's progress")} lead={t("Approve consent, see their shortlist, applications and deadlines. You can look, not change anything: the decisions stay theirs.")} />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <ParentView />
        </Container>
      </section>
    </>
  );
}
