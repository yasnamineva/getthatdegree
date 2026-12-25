import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { CounsellorApp } from "./counsellor-app";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/counsellor", t("Dashboard for school counsellors"));
}

export default async function CounsellorPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="school"
        eyebrow={t("For schools")}
        title={t("Your whole caseload in one view")}
        lead={t("A free dashboard for school counsellors and class teachers: who is on track, who needs help, and every deadline across the year group.")}
      />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <Suspense fallback={<div className="h-[520px] animate-pulse rounded-[18px] bg-white/60" />}>
            <CounsellorApp />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
