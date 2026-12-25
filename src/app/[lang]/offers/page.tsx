import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { Offers } from "./offers";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/offers", t("Offers and decision"));
}

export default async function OffersPage() {
  const t = await getT();
  return (
    <>
      <AppHero
        eyebrow={t("Decide")}
        title={t("Offers and decision")}
        lead={t("Log each offer with its conditions, deadlines and deposit, then compare them side by side before you commit.")}
      />
      <div className="!bg-sand">
        <Container className="py-14 md:py-20">
          <Offers />
        </Container>
      </div>
    </>
  );
}
