import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import { AppHero } from "@/components/hero";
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
        eyebrow={t("Documents")}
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
            {t("The usual order, as general guidance. Get an apostille or a sworn translation only if the university or the issuing office asks for it.")}
          </p>
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {bulgarianSteps.map((s, i) => (
              <li key={s.title} className="rounded-[18px] border border-white/15 bg-white/[0.06] p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan font-serif font-bold text-ink">{i + 1}</span>
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-cyan">{t(s.when)}</span>
                </div>
                <p className="mt-3 font-serif text-lg font-bold">{t(s.title)}</p>
                <p className="mt-1 text-sm leading-[1.55] text-white/75">{t(s.detail)}</p>
              </li>
            ))}
          </ol>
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
        title={t("Need translations or an apostille handled for you?")}
        actions={[{ label: t("Ask an adviser"), href: "/advisers" }]}
      />
    </>
  );
}
