import type { Metadata } from "next";
import { FramedPhoto } from "@/components/framed-photo";
import { Rows } from "@/components/rows";
import { AppHero } from "@/components/hero";
import { Container, CtaBand } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { features } from "@/lib/features";
import { pageMeta } from "@/lib/seo";
import { careerMeta } from "@/lib/careers";
import { CareersHub } from "./careers-hub";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/careers", t("Careers"));
}

const concepts = [
  {
    term: "Exposure",
    text: "AI could touch some tasks in this job. That says nothing yet about whether the job disappears: most exposed jobs change rather than vanish.",
  },
  {
    term: "Augmentation",
    text: "AI helps people do the work faster or better. Novices often gain the most, so learning to use AI well is a real advantage.",
  },
  {
    term: "Automation",
    text: "AI does a task with little human input. Entry-level jobs built mostly on such tasks may shrink first, so it's worth planning a broader skill set.",
  },
];

export default async function CareersPage() {
  const t = await getT();
  return (
    <>
      <AppHero photo="laboratory" inset="site-plans"
        title={t("Find work you'll love, with a future")}
        lead={t("Careers matched to your interests, values and grades, with an honest look at demand in Bulgaria and Europe and how AI is changing each job.")}
      />
      <section className="!bg-sand">
        <Container className="py-12 md:py-16">
          <CareersHub />
        </Container>
      </section>

      <section className="navy-band text-white">
        <Container className="py-16 md:py-20">
          <div className="grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
            <FramedPhoto photo="computer-lab" dark className="h-[280px] md:h-[560px]" />
            <div>
              <h2 className="font-serif text-[28px] font-semibold leading-[1.2] md:text-[38px]">{t("How we talk about AI and jobs")}</h2>
              <p className="mt-4 leading-[1.6] text-white/80">
                {t("Nobody knows exactly what work will look like in 2035. We combine the best current studies, show where they disagree, and never tell you a job is doomed. Your interests always come first.")}
              </p>
              <div className="mt-8"><Rows dark items={concepts.map((c) => ({ title: t(c.term), text: t(c.text) }))} /></div>
            </div>
          </div>
          <p className="mt-10 text-sm text-white/80">
            {t("Sources")}:{" "}
            {careerMeta.sources.map((s, i) => (
              <span key={s.url}>
                {i > 0 && " · "}
                <a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-white">
                  {s.label}
                </a>
              </span>
            ))}
            . {t("Career outlooks are our editorial estimates from these studies and are reviewed every six months.")}
          </p>
        </Container>
      </section>

      {features.aiChat ? (
        <CtaBand title={t("Not sure where to start? Talk it through with the AI career coach.")} actions={[{ label: t("Open the career coach"), href: "/careers/coach" }]} tone="plum" />
      ) : (
        <CtaBand title={t("Not sure where to start?")} actions={[{ label: t("Take the career quiz"), href: "/careers/quiz" }]} tone="plum" />
      )}
    </>
  );
}
