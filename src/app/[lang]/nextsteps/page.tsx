import type { Metadata } from "next";
import Link from "@/components/link";
import { PageHero } from "@/components/hero";
import { Container, CtaBand } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/nextsteps", t("Next Steps"));
}

const steps = [
  { title: "Discover what to study", text: "A free ten-minute interest assessment suggests fields, careers and programmes.", href: "/discover", cta: "Start Discover" },
  { title: "Run the University Wizard", text: "Tell us your destination, language, budget and grades, and get a shortlist that explains each fit and what still needs confirming.", href: "/wizard", cta: "Open the wizard" },
  { title: "Build your profile", text: "Grades, language certificates, tests and activities, entered once and reused everywhere.", href: "/profile", cta: "Edit profile" },
  { title: "Check the money", text: "Compare total costs across your shortlist and find scholarships you can apply for.", href: "/money", cta: "Budget calculator" },
  { title: "Choose your package", text: "Planning is free for Bulgaria and one country abroad at a time. Plus covers several countries, and Guided adds checks by an adviser.", href: "/packages", cta: "See packages" },
  { title: "Plan your calendar", text: "Every application, exam and document deadline is added to your calendar automatically.", href: "/deadlines", cta: "View deadlines" },
  { title: "Prepare and apply", text: "Each application gets a step-by-step checklist for its application system, with reminders if you turn them on.", href: "/dashboard", cta: "Open dashboard" },
  { title: "Get expert help", text: "Ask an adviser to check your shortlist, a motivation letter or a full application.", href: "/advisers", cta: "See adviser services" },
];

export default async function NextStepsPage() {
  const t = await getT();
  return (
    <>
      <PageHero photo="graduate-path" title={t("Next Steps")} lead={t("From first idea to enrolment, here's how to move forward with your applications.")} />
      <Container className="py-16 md:py-20">
        <ol className="divide-y divide-line border-y border-line">
          {steps.map((s, i) => (
            <li key={s.title} className="grid gap-4 py-8 md:grid-cols-[80px_1fr_auto] md:items-center">
              <span className="font-serif text-3xl font-bold text-primary">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h2 className="font-serif text-xl font-bold">{t(s.title)}</h2>
                <p className="mt-1 text-muted">{t(s.text)}</p>
              </div>
              <Link href={s.href} className="rounded-[18px] text-base font-semibold text-primary hover:text-primary-hover">
                {t(s.cta)} →
              </Link>
            </li>
          ))}
        </ol>
      </Container>
      <CtaBand
        title={t("Ready when you are.")}
        actions={[
          { label: t("Create free profile"), href: "/signup" },
          { label: t("Write to us"), href: "/contact" },
        ]}
      />
    </>
  );
}
