import type { Metadata } from "next";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { ProfileEditor } from "./profile-editor";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/profile", t("My profile"));
}

export default async function ProfilePage() {
  const t = await getT();
  return (
    <>
      <AppHero
        eyebrow={t("Applicant profile")}
        title={t("Everything universities will ask you")}
        lead={t("Fill it in once. The wizard, your checklists and your CV all use it.")}
      />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <ProfileEditor />
        </Container>
      </section>
    </>
  );
}
