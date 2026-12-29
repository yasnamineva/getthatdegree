import type { Metadata } from "next";
import { PageHero } from "@/components/hero";
import { Container, CtaBand, SectionHeading } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { features } from "@/lib/features";
import { motion } from "@/lib/motion";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/why", t("Why GetThatDegree?"));
}

const comparison = [
  ["Initial assessment", "Mostly human", "Automatic, from your answers"],
  ["University research", "Mostly manual", "Searchable, with a source for every requirement we show"],
  ["Requirement checking", "Human-led", "Automatic at least once a month, against the official pages"],
  ["Calendar creation", "Manual", "Automated"],
  ["Document checklists", "Manual", "Generated from structured requirements"],
  ["Progress tracking", "Human follow-up", "Student dashboard"],
  ...(features.aiChat ? [["Routine questions", "Consultant", "AI assistant"]] : []),
  ["Complex questions", "Consultant", "Paid adviser, when you need one"],
];

const pillars = [
  { title: "Transparent pricing", text: "Searching and planning are free. Plus and Guided are one payment for one admissions cycle, with no monthly fees." },
  { title: "No money from universities", text: "Universities can't pay us to be listed, ranked or recommended. That leaves us free to show you any programme, whoever runs it." },
  { title: "Information you can trace", text: "Every requirement, fee and deadline we show links to its official source and the date we checked it. If we couldn't confirm something, we say so." },
  { title: "Human help on demand", text: "The site handles routine work. Advisers step in for decisions that need expertise." },
];

export default async function WhyPage() {
  const t = await getT();
  return (
    <>
      <PageHero photo="student-campus-walk"
        title={t("Why GetThatDegree?")}
        lead={t("Traditional consultancies do most of the work by hand. We automate the routine parts so expert time goes where it matters.")}
      />

      <Container className="py-16 md:py-20">
        <ul className="grid gap-10 md:grid-cols-2">
          {pillars.map((p, i) => (
            <li key={p.title} {...motion("fold", { delay: (i % 2) * 120 })} className="border-t-2 border-primary pt-5">
              <h2 className="font-serif text-xl font-bold">{t(p.title)}</h2>
              <p className="mt-2 text-muted">{t(p.text)}</p>
            </li>
          ))}
        </ul>
      </Container>

      <section className="bg-sand">
        <Container className="py-16 md:py-20">
          <SectionHeading title={t("A different operating model")} lead={t("How each part of the admissions journey is handled.")} />
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-foreground text-sm font-semibold">
                  <th className="py-3 pr-4">{t("Activity")}</th>
                  <th className="py-3 pr-4 text-muted">{t("Traditional consultancy")}</th>
                  <th className="py-3 text-primary">GetThatDegree</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map(([activity, old, ours]) => (
                  <tr key={activity} className="border-b border-line">
                    <td className="py-3.5 pr-4 font-semibold">{t(activity)}</td>
                    <td className="py-3.5 pr-4 text-muted">{t(old)}</td>
                    <td className="py-3.5">{t(ours)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      <CtaBand
        title={t("See what your journey looks like.")}
        actions={[
          { label: t("Create free profile"), href: "/signup" },
          { label: t("See packages"), href: "/packages" },
          { label: t("Who pays us"), href: "/independence" },
        ]}
      />
    </>
  );
}
