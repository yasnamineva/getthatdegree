import type { Metadata } from "next";
import { PageHero } from "@/components/hero";
import { Container, Notice, SectionHeading } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { RequestForm } from "./request-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/advisers", t("Advisers"));
}

const services = [
  { title: "Consultations", text: "30-minute video calls to review your shortlist, strategy or a specific question." },
  { title: "Document reviews", text: "Detailed feedback on motivation letters, CVs and complete applications, with a fixed turnaround." },
  { title: "Several checks together", text: "The Guided package puts three consultations, a shortlist check, a letter review and a full application review into one price." },
];

export default async function AdvisersPage() {
  const t = await getT();
  return (
    <>
      <PageHero photo="meeting"
        title={t("Advisers")}
        lead={t("AI guidance for everyone. Expert assistance when you need it, with a clear scope and the price agreed before we start.")}
      />
      <Container className="py-16 md:py-20">
        <ul className="grid gap-10 md:grid-cols-3">
          {services.map((s) => (
            <li key={s.title} className="border-t-2 border-plum pt-5">
              <h2 className="font-serif text-xl font-bold">{t(s.title)}</h2>
              <p className="mt-2 text-muted">{t(s.text)}</p>
            </li>
          ))}
        </ul>
      </Container>
      <section className="bg-sand">
        <Container className="grid gap-12 py-16 md:grid-cols-[1fr_1.4fr] md:py-20">
          <div>
            <SectionHeading
              title={t("Talk to us")}
              lead={t("Tell us what you need. Consultations included in your package are used first; anything else is quoted before we start.")}
            />
            <div className="mt-6 [&>p]:bg-background">
              <Notice>{t("Adviser services aren't open yet, so this form doesn't send anything.")}</Notice>
            </div>
          </div>
          <RequestForm />
        </Container>
      </section>
    </>
  );
}
