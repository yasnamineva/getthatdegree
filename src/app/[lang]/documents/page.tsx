import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import { SidePhoto } from "@/components/side-photo";
import { Rows } from "@/components/rows";
import { AppHero } from "@/components/hero";
import { WithTerms } from "@/components/terms";
import { Container, CtaBand } from "@/components/ui";
import { bulgarianSteps, formLabels } from "@/lib/documents";
import { DocumentsPlanner } from "./documents-planner";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/documents", t("Documents"));
}

export default async function DocumentsPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="documents"
        title={t("The right papers, in the right form")}
        lead={t("What the official pages of your programmes ask for, and how to get Bulgarian school documents ready in time.")}
      />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <DocumentsPlanner />
        </Container>
      </section>

      <section className="navy-band text-white">
        <Container className="py-16 md:py-20">
          <h2 className="font-serif text-[28px] font-semibold leading-[1.3] md:text-[36px]">{t("From Bulgarian school papers to an accepted application")}</h2>
          <p className="mt-3 max-w-2xl text-white/75">
            {t("If you translate first and then need an apostille, you pay for a second translation.")}
          </p>
          <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-16">
            <Rows dark ordered items={bulgarianSteps.map((s) => ({ note: t(s.when), title: t(s.title), text: <WithTerms dark text={t(s.detail)} /> }))} />
            <div className="md:sticky md:top-28 md:self-start"><SidePhoto photo="translations-apostilles" className="h-[280px] md:h-[460px]" /></div>
          </div>
        </Container>
      </section>

      <section>
        <Container className="py-16 md:py-20">
          <h2 className="font-serif text-[28px] font-semibold">{t("What the terms mean")}</h2>
          <dl className="mt-8 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {Object.values(formLabels).map((f) => (
              <div key={f.label} className="flex gap-4">
                <Icon name="book" className="mt-1 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <dt className="font-semibold">{t(f.label)}</dt>
                  <dd className="mt-1 text-sm leading-[1.6] text-muted">{t(f.detail)}</dd>
                </div>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <CtaBand
        title={t("Not sure about a document?")}
        actions={[{ label: t("Translation and apostille by country"), href: "/diploma-translation" }, { label: t("Write to us"), href: "/contact" }]}
      />
    </>
  );
}
