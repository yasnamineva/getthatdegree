import type { Metadata } from "next";
import Link from "@/components/link";
import { Icon, type IconName } from "@/components/icons";
import { ArrowIcon, Button, Container, CtaBand } from "@/components/ui";
import { fields, riasecLabels } from "@/lib/fields";
import { motion } from "@/lib/motion";
import type { Riasec } from "@/lib/types";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { ResultLink } from "./result-link";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/discover", t("Discover"));
}

const steps: { title: string; text: string; icon: IconName }[] = [
  { title: "48 quick statements", text: "Rate everyday activities from \"dislike\" to \"love it\". There are no right answers.", icon: "pencil" },
  { title: "Your favourite subjects", text: "Tell us which school subjects energise you. Universities often require them.", icon: "book" },
  { title: "Your interest profile", text: "Your top three interest types, the fields that fit them, careers and real programmes.", icon: "sparkle" },
];

const codes: Riasec[] = ["R", "I", "A", "S", "E", "C"];

export default async function DiscoverPage() {
  const t = await getT();
  return (
    <>
      <section className="hero">
        <Container className="flex flex-col items-center pb-10 pt-14 text-center md:pb-14 md:pt-20">
          <p {...motion("fold")} className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-primary">
            {t("Not sure what to study?")}
          </p>
          <h1 {...motion("fold")} className="mt-4 max-w-3xl font-serif text-[44px] font-semibold leading-[1.1] text-foreground md:text-[60px]">
            {t("Discover what fits you")}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-[1.5] text-muted">
            {t("A free, ten-minute interest assessment that turns what you enjoy into fields of study, careers and real programmes.")}
          </p>
          <div className="mt-10 flex flex-col items-center gap-4">
            <Button href="/discover/assessment" motionProps={motion("fold", { delay: 300 })}>
              {t("Start the assessment")}
            </Button>
            <ResultLink />
          </div>
        </Container>
      </section>

      <section>
        <Container className="py-20 text-center">
          <h2 className="font-serif text-[28px] font-semibold leading-[1.4] md:text-[36px]">{t("How it works")}</h2>
          <ol className="mt-12 grid gap-12 md:grid-cols-3 md:gap-8">
            {steps.map((s, i) => (
              <li key={s.title} {...motion("fold", { delay: 200 + i * 150 })} className="flex flex-col items-center">
                <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-primary/[0.07] text-primary">
                  <Icon name={s.icon} className="h-10 w-10" />
                  <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-6 font-serif text-xl font-bold">{t(s.title)}</h3>
                <p className="mt-2 max-w-[260px] leading-[1.5] text-foreground/80">{t(s.text)}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="navy-band text-white">
        <Container className="py-20 md:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 {...motion("fold")} className="font-serif text-[28px] font-semibold leading-[1.4] md:text-[36px]">
              {t("Six ways of enjoying work")}
            </h2>
            <p className="mt-4 text-lg leading-[1.5] text-white/80">
              {t("The assessment uses the Holland (RIASEC) model, the most widely used framework for career interests. Most people are a mix of two or three types.")}
            </p>
          </div>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {codes.map((c) => (
              <li key={c} className="flex gap-4 rounded-[18px] border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm">
                <span className="font-serif text-[44px] font-bold leading-none text-cyan">{c}</span>
                <span>
                  <span className="block font-serif text-lg font-bold">{t(riasecLabels[c].name)}</span>
                  <span className="mt-1 block text-sm leading-[1.5] text-white/75">{t(riasecLabels[c].short)}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-white/80">
            {t("It helps you explore; it is not a test of ability or a psychological diagnosis. An adviser can talk your results through with you.")}
          </p>
        </Container>
      </section>

      <section id="fields" className="scroll-mt-24 bg-sand">
        <Container className="py-16 md:py-20">
          <h2 className="font-serif text-[28px] font-semibold leading-[1.2] md:text-[40px]">{t("Explore fields of study")}</h2>
          <p className="mt-3 text-lg text-muted">{t("What you study, which subjects help, and where it can lead")}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((f) => (
              <li key={f.id} className="flex">
                <Link
                  href={`/discover/fields/${f.id}`}
                  className="group flex w-full items-center justify-between gap-4 rounded-[18px] border border-line bg-background p-5 transition-colors hover:border-primary"
                >
                  <h3 className="text-lg font-semibold leading-snug group-hover:text-primary">{t(f.label)}</h3>
                  <ArrowIcon className="h-6 w-6 shrink-0 text-primary transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <CtaBand title={t("Already know what you want to study?")} actions={[{ label: t("Open the University Wizard"), href: "/wizard" }]} tone="plum" />
    </>
  );
}
