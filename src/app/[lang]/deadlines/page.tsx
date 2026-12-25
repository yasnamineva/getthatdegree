import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import { Container, Notice } from "@/components/ui";
import { DeadlineCalendar } from "./deadline-calendar";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/deadlines", t("Deadlines"));
}

export default async function DeadlinesPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="planner"
        eyebrow={t("Organise")}
        title={t("Deadlines")}
        lead={t("Confirmed dates for your programmes, each with its official source, and a list of the ones still to confirm.")}
      />
      <Container className="py-14 md:py-20">
        <div className="mb-10">
          <Notice>{t("Only dates an official page gives for this intake count as confirmed. Universities can change them, so check the source before you rely on one.")}</Notice>
        </div>
        <DeadlineCalendar />
      </Container>
    </>
  );
}
