import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { Onboarding } from "./onboarding";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/signup", t("Create your profile"));
}

export default async function SignupPage() {
  const t = await getT();
  return (
    <>
      <section className="hero text-foreground">
        <Container className="py-14 md:py-16">
          <h1 className="font-serif text-3xl font-semibold md:text-5xl">{t("Create your free profile")}</h1>
          <p className="mt-4 max-w-xl text-muted">
            {t("Five short steps. Every answer except the study level can wait, and you can explore without a profile.")}
          </p>
        </Container>
      </section>
      <Container className="py-14 md:py-20">
        <Onboarding />
      </Container>
    </>
  );
}
