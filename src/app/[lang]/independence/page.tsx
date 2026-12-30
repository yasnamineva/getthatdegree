import type { Metadata } from "next";
import { PageHero } from "@/components/hero";
import { Button, Container, CtaBand, SectionHeading } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { formatDate } from "@/lib/format";
import { features } from "@/lib/features";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/independence", t("Who pays us"));
}

// A public promise: change it together with the terms, and update the date.
const policyDate = "2026-12-30";
const unifyPage = "https://www.unify.bg/blog/unify-bezplatno-kandidatstvane-v-Holandia";

const refused = [
  "To be listed, or to have another university left out",
  "To appear higher in search results or matches",
  "To be recommended, or to get a better fit label",
  "To send an invitation to a student",
  "To be used as an example on our pages or in our articles",
  "A commission when a student applies or enrols",
];

// Describes src/lib/finder.ts, src/lib/matching.ts and src/lib/assistant-tools.ts. Update it when those change.
const orders = [
  {
    title: "University search",
    text: "First come the universities that get the most interest from Bulgaria. We count how often their Bulgarian Wikipedia article was opened in 12 months. For universities abroad we add the English article, which counts more the more Bulgarians study in that country, according to UNESCO. You can sort by fee, deadline, name or fit instead. When a fee or date is unknown, it goes last.",
  },
  {
    title: "University Wizard",
    text: "First comes the fit label, from strong fit to not matching now. Within a label we add up points for subject, school results, language, budget, place and dates. If cost is your priority, budget counts double. Ties go to English-taught programmes if you asked for them, then to the lower yearly cost, then to the name.",
  },
  ...(features.aiChat
    ? [{ title: "AI assistant", text: "It searches the same catalogue. The closest match to your words comes first, then the lower known fee, then the name." }]
    : []),
  {
    title: "Examples on the home page",
    text: "Our team picks the countries shown there. They are examples, not a ranking.",
  },
];

const disclosure = [
  "Who pays, and what they pay for",
  "How the amount is worked out",
  "Which pages, results or advice it could affect",
  "The date it starts",
];

const questions = [
  "Who pays you if I apply or enrol?",
  "Do some universities pay you more than others?",
  "Which universities don't you work with?",
  "Will you tell me about a good programme that doesn't pay you?",
];

export default async function IndependencePage() {
  const t = await getT();
  const locale = await getLocale();
  return (
    <>
      <PageHero photo="graduate-father" title={t("Who pays us")} lead={t("Students and parents, and only for optional help. Universities can't pay us for anything that affects what you see.")} />

      <Container className="grid gap-12 py-16 md:grid-cols-2 md:py-20">
        <section>
          <SectionHeading title={t("Where our money comes from")} />
          <div className="mt-5 space-y-4 leading-[1.7]">
            <p>{t("Searching, matching and planning are free. Families can pay once for Plus, to apply in several countries, or for Guided, to have an adviser check the work. They can also pay for a single adviser service.")}</p>
            <p>{t("We haven't switched payments on yet, so nobody is paying us today. The dashboard for school counsellors is free too.")}</p>
          </div>
          <div className="mt-6">
            <Button href="/packages" variant="outline">
              {t("See packages")}
            </Button>
          </div>
        </section>
        <section>
          <SectionHeading title={t("What universities can't pay us for")} />
          <ul className="mt-5 list-disc space-y-3 pl-5 leading-[1.6] marker:text-primary">
            {refused.map((r) => (
              <li key={r}>{t(r)}</li>
            ))}
          </ul>
        </section>
      </Container>

      <section id="order" className="scroll-mt-24 bg-sand">
        <Container className="py-16 md:py-20">
          <SectionHeading title={t("How results are ordered")} lead={t("No payment plays a part in any of these lists.")} />
          <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {orders.map((o) => (
              <div key={o.title}>
                <dt className="text-lg font-bold">{t(o.title)}</dt>
                <dd className="mt-2 leading-[1.6]">{t(o.text)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 max-w-2xl leading-[1.6]">
            {t("This order has a weak spot: a small university can be excellent and still appear low, because few people look it up. And no list here ranks how good a university is.")}
          </p>
        </Container>
      </section>

      <Container className="grid gap-12 py-16 md:grid-cols-2 md:py-20">
        <section>
          <SectionHeading title={t("How agencies are paid")} />
          <div className="mt-5 space-y-4 leading-[1.7]">
            <p>
              {t("Some agencies are free for families because universities pay them. The Bulgarian agency UNIFY says this openly: its services are free for students applying to the universities it represents, and those universities pay it.")}{" "}
              <a href={unifyPage} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">
                {t("Read UNIFY's explanation (in Bulgarian)")} ↗
              </a>
            </p>
            <p>{t("That can be a good deal if the university you want is one of theirs. It also means it helps to ask about the universities that aren't. We don't know how every agency is paid.")}</p>
          </div>
        </section>
        <section>
          <SectionHeading title={t("Ask any adviser, including us")} />
          <ul className="mt-5 list-disc space-y-3 pl-5 leading-[1.6] marker:text-primary">
            {questions.map((q) => (
              <li key={q}>{t(q)}</li>
            ))}
          </ul>
        </section>
      </Container>

      <section className="bg-sand">
        <Container className="py-16 md:py-20">
          <div className="grid gap-8 md:grid-cols-2 md:gap-16">
            <SectionHeading title={t("If this ever changes")} lead={t("We don't plan to change it. If we ever did, we would publish these things on this page before the change starts, and label every place it affects.")} />
            <div>
          <ul className="list-disc space-y-3 pl-5 leading-[1.6] marker:text-primary">
            {disclosure.map((d) => (
              <li key={d}>{t(d)}</li>
            ))}
          </ul>
          <p className="mt-6 max-w-2xl leading-[1.6]">
            {t("The same goes for money from anyone else, such as language schools, translators or banks. We have no paid agreements with them today.")}
          </p>
          <p className="mt-6 text-sm text-muted">{t("Policy date: {date}", { date: formatDate(policyDate, locale) })}</p>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        title={t("See which programmes fit you.")}
        actions={[
          { label: t("Find programmes"), href: "/universities" },
          { label: t("Read the terms"), href: "/terms" },
        ]}
      />
    </>
  );
}
