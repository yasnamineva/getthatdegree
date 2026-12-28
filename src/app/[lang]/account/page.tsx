import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { AccountPanel } from "./account-panel";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/account", t("Account"));
}

export default async function AccountPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="landing-reading-room" title={t("Your account")} lead={t("Sync, privacy and parental consent.")} />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <AccountPanel />
        </Container>
      </section>
    </>
  );
}
