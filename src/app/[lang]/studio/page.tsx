import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import Link from "@/components/link";
import { Container } from "@/components/ui";
import { StudioHome } from "./studio-home";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/studio", t("Writing Studio"));
}

export default async function StudioPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="books"
        eyebrow={t("Writing Studio")}
        title={t("Your words, made stronger")}
        lead={t("Build your CV from your profile and draft motivation letters and personal statements with guided prompts and instant feedback. We never write it for you.")}
      />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <StudioHome />
          <p className="mt-10">
            <Link href="/guides" className="font-semibold text-primary underline underline-offset-2">{t("Read the guides first: letter, CV, portfolio, interview")}</Link>
          </p>
        </Container>
      </section>
    </>
  );
}
