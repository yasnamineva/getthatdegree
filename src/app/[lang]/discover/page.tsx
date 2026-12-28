import type { Metadata } from "next";
import Link from "@/components/link";
import { FramedPhoto } from "@/components/framed-photo";
import { AppHero } from "@/components/hero";
import { Rows } from "@/components/rows";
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

const steps: { title: string; text: string }[] = [
  { title: "48 quick statements", text: "Rate everyday activities from \"dislike\" to \"love it\". There are no right answers." },
  { title: "Your favourite subjects", text: "Tell us which school subjects energise you. Universities often require them." },
  { title: "Your interest profile", text: "Your top three interest types, the fields that fit them, careers and real programmes." },
];

const codes: Riasec[] = ["R", "I", "A", "S", "E", "C"];

export default async function DiscoverPage() {
  const t = await getT();
  return (
    <>
      <AppHero
        photo="library-group"
        inset="laboratory"
        title={t("Discover what fits you")}
        lead={t("A free, ten-minute interest assessment that turns what you enjoy into fields of study, careers and real programmes.")}
      >
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <Button href="/discover/assessment">{t("Start the assessment")}</Button>
          <ResultLink />
        </div>
      </AppHero>

      <section>
        <Container className="grid gap-10 py-16 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16 md:py-20">
          <FramedPhoto photo="garden-notes" className="h-[280px] md:h-[440px]" />
          <div className="self-center">
            <h2 className="font-serif text-[28px] font-semibold leading-[1.2] md:text-[38px]">{t("How it works")}</h2>
            <div className="mt-6"><Rows ordered items={steps.map((s) => ({ title: t(s.title), text: t(s.text) }))} /></div>
          </div>
        </Container>
      </section>

      <section className="navy-band text-white">
        <Container className="py-20 md:py-24">
          <div className="max-w-2xl">
            <h2 {...motion("fold")} className="font-serif text-[28px] font-semibold leading-[1.2] md:text-[38px]">
              {t("Six ways of enjoying work")}
            </h2>
            <p className="mt-4 text-lg leading-[1.5] text-white/80">
              {t("The assessment uses the Holland (RIASEC) model, the most widely used framework for career interests. Most people are a mix of two or three types.")}
            </p>
          </div>
          <ul className="mt-10 grid gap-x-12 border-t border-white/25 md:grid-cols-2">
            {codes.map((c) => (
              <li key={c} className="flex items-baseline gap-5 border-b border-white/25 py-5">
                <span className="w-8 shrink-0 font-serif text-[34px] font-semibold leading-none text-cyan">{c}</span>
                <span>
                  <span className="block text-[19px] font-semibold">{t(riasecLabels[c].name)}</span>
                  <span className="mt-1 block leading-[1.5] text-white/80">{t(riasecLabels[c].short)}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-2xl text-sm text-white/80">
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
