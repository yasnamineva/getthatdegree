import type { Metadata } from "next";
import { AppHero } from "@/components/hero";
import { Container, CtaBand } from "@/components/ui";
import { HomeExams } from "./home-exams";
import { Planner } from "./planner";
import { Requirements } from "./requirements";
import { TestLibrary } from "./test-library";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/tests", t("Matura 2027, entrance exams and language tests"));
}

export default async function TestsPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="exam-writing"
        title={t("Which exams do you need?")}
        lead={t("Maturas and entrance exams for Bulgarian universities, and the language certificates and exams for studying abroad.")}
      />

      <section>
        <Container className="py-12 md:py-16">
          <HomeExams />
        </Container>
      </section>

      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <Requirements />
        </Container>
      </section>

      <section className="navy-band text-white">
        <Container className="py-16 md:py-20">
          <Planner />
        </Container>
      </section>

      <section>
        <Container className="py-16 md:py-20">
          <h2 className="font-serif text-[28px] font-semibold leading-[1.4] text-primary md:text-[36px]">{t("Language certificates and exams abroad")}</h2>
          <p className="mt-2 max-w-2xl font-bold tracking-[0.05em]">{t("Formats, fees, validity and where to sit each test in Bulgaria")}</p>
          <div className="mt-8">
            <TestLibrary />
          </div>
          <p className="mt-10 flex gap-2 text-sm text-muted">
            {t("Fees are approximate and often set in GBP or USD; formats and policies change. Each test page links to the official source.")}
          </p>
        </Container>
      </section>

      <CtaBand
        title={t("Not sure which tests your shortlist needs?")}
        actions={[
          { label: t("Run the University Wizard"), href: "/wizard" },
          { label: t("Write to us"), href: "/contact" },
        ]}
        tone="plum"
      />
    </>
  );
}
