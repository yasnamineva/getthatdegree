import type { Metadata } from "next";
import { PageHero } from "@/components/hero";
import { Container, CtaBand } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { keyTopics } from "@/lib/key-topics";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/keytopics", t("Key Topics"));
}

export default async function KeyTopicsPage() {
  const t = await getT();
  return (
    <>
      <PageHero photo="first-shortlist"
        title={t("Key Topics")}
        lead={t("Explore the areas every applicant needs to get right, from choosing programmes to enrolling at your university")}
      />

      <section className="!bg-sand">
        <Container className="grid gap-5 py-12 md:grid-cols-2 md:py-16">
          {keyTopics.map((topic) => (
            <article key={topic.slug} id={topic.slug} className="scroll-mt-28 rounded-[24px] bg-white p-6 md:p-9">
              <h2 className="font-serif text-2xl font-semibold leading-[1.25]">{t(topic.title)}</h2>
              <p className="mt-3 text-[17px] font-medium leading-[1.5]">{t(topic.intro)}</p>
              <ul className="prose-link mt-5 list-disc space-y-3 pl-5 leading-[1.55] text-muted marker:text-primary">
                {topic.points.map((point) => <li key={point}>{t(point)}</li>)}
              </ul>
            </article>
          ))}
        </Container>
      </section>

      <CtaBand title={t("Ready to start your applications?")} actions={[{ label: t("Next steps"), href: "/nextsteps" }]} />
    </>
  );
}
