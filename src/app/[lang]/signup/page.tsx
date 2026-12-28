import type { Metadata } from "next";
import { Photo } from "@/components/photo";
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
      <Container className="grid gap-12 pb-16 pt-6 md:pb-20 md:pt-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,38%)]">
        <div>
          <h1 className="intro-rise font-serif text-[34px] font-semibold leading-[1.15] md:text-[46px]">{t("Create your free profile")}</h1>
          <p className="mt-4 max-w-xl text-lg leading-[1.55] text-muted">
            {t("Five short steps. Every answer except the study level can wait, and you can explore without a profile.")}
          </p>
          <div className="mt-10"><Onboarding /></div>
        </div>
        <Photo id="student-headphones" eager sizes="(min-width: 1024px) 38vw, 100vw" className="intro-photo !sticky top-24 hidden h-[640px] self-start rounded-[26px] lg:block" />
      </Container>
    </>
  );
}
