import type { Metadata } from "next";
import { PageHero } from "@/components/hero";
import { Container, CtaBand, SectionHeading } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { features } from "@/lib/features";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/about", t("About"));
}

const workflow = [
  { title: "Collect", text: "We gather requirements and deadlines from official university and government sources." },
  { title: "Structure", text: "Information is extracted into structured records per programme, intake and applicant category." },
  { title: "Link", text: "Every value keeps the exact words and a link to the official page it comes from, so you can check it yourself." },
  { title: "Publish", text: "Each record shows its source link, academic year and the date it was last checked." },
  { title: "Monitor", text: "At least once a month AI opens the same official pages again and updates what has changed. If a page can't be opened, the older check date stays, and we flag dates checked more than a month ago." },
];

const principles = [
  ...(features.aiChat ? ["AI explains and organises sourced information. It can make mistakes, so its answers show the sources for you to check."] : []),
  "We distinguish confirmed facts from estimates and information that still needs verification.",
  "Students and parents pay us, and only for optional help. Universities can't pay to be listed, ranked, recommended or to send invitations.",
  "We never guarantee admission. Universities make admission decisions.",
];

export default async function AboutPage() {
  const t = await getT();
  return (
    <>
      <PageHero photo="campus"
        title={t("About")}
        lead={t("We are building a technology-enabled admissions platform that makes applying to university accessible, transparent and accurate.")}
      />

      <Container className="py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-2">
          <SectionHeading title={t("Our mission")} />
          <div className="space-y-4 text-lg leading-relaxed text-foreground/85">
            <p>
              {t("Applying to university, especially abroad, is complicated. Requirements differ by country, deadlines are scattered across systems and good advice is expensive.")}
            </p>
            <p>
              {t("We combine self-service tools, admissions data with official sources and optional human expertise, so every student can manage their own applications.")}
            </p>
          </div>
        </div>
      </Container>

      <section className="bg-sand">
        <Container className="py-16 md:py-20">
          <SectionHeading title={t("How we verify information")} lead={t("A wrong deadline can cost a student a year. This is our process.")} />
          <ol className="mt-10 grid gap-px bg-line md:grid-cols-5">
            {workflow.map((step, i) => (
              <li key={step.title} className="bg-sand p-5 md:bg-background">
                <span className="font-serif text-sm font-bold text-plum">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 font-serif text-lg font-bold">{t(step.title)}</h3>
                <p className="mt-2 text-sm text-muted">{t(step.text)}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <Container className="py-16 md:py-20">
        <SectionHeading title={t("Our principles")} />
        <ul className="mt-8 space-y-4">
          {principles.map((p) => (
            <li key={p} className="flex gap-3 text-lg leading-relaxed text-foreground/85">
              <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {t(p)}
            </li>
          ))}
        </ul>
      </Container>

      <CtaBand
        title={t("Want to know more?")}
        actions={[
          { label: t("Who pays us"), href: "/independence" },
          { label: t("Write to us"), href: "/contact" },
          { label: t("Read the blog"), href: "/blog" },
        ]}
      />
    </>
  );
}
