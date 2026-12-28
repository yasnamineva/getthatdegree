import type { Metadata } from "next";
import { Suspense } from "react";
import { Photo } from "@/components/photo";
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
    <Container className="grid gap-12 pb-16 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,46%)] md:pt-9">
      <div className="intro-rise self-center">
        <h1 className="font-serif text-[34px] font-semibold leading-[1.15] md:text-[46px]">{t("Sign in to GetThatDegree")}</h1>
        <p className="mt-4 max-w-lg text-lg leading-[1.55] text-muted">{t("Keep your profile, shortlist, letters and deadlines safe and in sync on every device.")}</p>
        <div className="mt-8">
          <Suspense fallback={<div className="h-[360px] max-w-md animate-pulse rounded-[18px] bg-sand" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
      <Photo id="landing-reading-room" eager sizes="(min-width: 768px) 46vw, 100vw" className="intro-photo hidden rounded-[26px] md:block md:h-[620px]" />
    </Container>
  );
}
