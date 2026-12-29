import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageHero } from "@/components/hero";
import { SidePhoto } from "@/components/side-photo";
import { Container, Notice, SectionHeading } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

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
        lead={t("Search and planning tools for everyone. Expert assistance when you need it, with a clear scope and the price agreed before we start.")}
      />
      <section className="navy-band text-white">
        <Container className="py-16 md:py-24">
          <ul className="grid gap-10 md:grid-cols-3 md:gap-14">
            {services.map((s) => (
              <li key={s.title} className="border-t border-white/30 pt-6">
                <h2 className="font-serif text-[23px] font-semibold leading-snug">{t(s.title)}</h2>
                <p className="mt-3 leading-[1.6] text-white/85">{t(s.text)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <section className="bg-sand">
        <Container className="grid gap-12 py-16 md:grid-cols-[1fr_1.4fr] md:py-20">
          <div>
            <SectionHeading
              title={t("Talk to us")}
              lead={t("Ask your question by email. It's free, and we aim to answer within 2 working days.")}
            />
            <div className="mt-6 [&>p]:bg-background">
              <Notice>{t("Paid adviser services can't be booked yet.")}</Notice>
            </div>
            <SidePhoto photo="students-talking" className="mt-8 h-[240px] md:h-[280px]" />
          </div>
          <ContactForm />
        </Container>
      </section>
    </>
  );
}
