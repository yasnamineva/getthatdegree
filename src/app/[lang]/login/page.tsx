import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { LoginForm } from "./login-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/login", t("Sign in"));
}

export default async function LoginPage() {
  const t = await getT();
  return (
    <>
      <AppHero eyebrow={t("Account")} title={t("Sign in to GetThatDegree")} lead={t("Keep your profile, shortlist, letters and deadlines safe and in sync on every device.")} />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <Suspense fallback={<div className="mx-auto h-[360px] max-w-md animate-pulse rounded-[18px] bg-white/60" />}>
            <LoginForm />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
