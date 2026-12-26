import type { Metadata } from "next";
import Link from "@/components/link";
import { PageHero } from "@/components/hero";
import { Container, Notice } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { formatDate } from "@/lib/format";
import { awardText, ukDiscounts } from "@/lib/scholarships";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/scholarships/uk-eu-discounts", t("Lower UK fees for EU students 2027/28"));
}

const sources = {
  parliament: "https://commonslibrary.parliament.uk/research-briefings/cbp-12326/",
  ucas: "https://www.ucas.com/applying/applying-university/dates-and-deadlines-uni-applications",
  visa: "https://www.gov.uk/student-visa",
};

const checks = [
  "Is the discount for every year or only the first?",
  "Does it cover your course? Medicine and foundation years are often excluded.",
  "Do you get it in a placement year or a year abroad?",
  "How much must you pay before you get the visa letter?",
  "Can the fee go up while you study?",
];

export default async function UkDiscountsPage() {
  const t = await getT();
  const locale = await getLocale();
  const checked = ukDiscounts.map((s) => s.checkedAt!).sort()[0];
  const source = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">{label} ↗</a>
  );
  return (
    <>
      <PageHero
        photo="country-united-kingdom"
        title={t("UK universities with lower fees for EU students")}
        lead={t("Since Brexit, Bulgarians pay the international fee in the UK. These {n} universities take part of it off, and most do it automatically.", { n: ukDiscounts.length })}
      />
      <Container className="space-y-14 py-14 md:py-20">
        <section aria-labelledby="compare">
          <h2 id="compare" className="font-serif text-2xl font-semibold md:text-[28px]">{t("Compare the discounts")}</h2>
          <p className="mt-3 text-muted">{t("In alphabetical order. For students starting in 2027/28. The official pages were read on {date}.", { date: formatDate(checked, locale) })}</p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {ukDiscounts.map((s) => {
              const fee = s.requirements.find((r) => r.id === "fee");
              return (
                <li key={s.id} className="grid gap-x-8 gap-y-2 py-6 md:grid-cols-[1.1fr_1fr_1.6fr]">
                  <div>
                    <h3 className="font-serif text-lg font-bold leading-snug">
                      <Link href={`/scholarships/${s.id}`} className="hover:text-primary">{t(s.provider)}</Link>
                    </h3>
                    <p className="mt-1 text-sm text-muted">{s.levels.map((l) => (l === "bachelor" ? t("Bachelor") : t("Master"))).join(", ")}</p>
                  </div>
                  <p className="font-semibold text-primary">{awardText(s, t, locale)}</p>
                  <div className="text-sm leading-[1.6]">
                    <p>{t(fee?.summary ?? s.covers!)}</p>
                    <p className="mt-1">
                      <Link href={`/scholarships/${s.id}`} className="font-semibold text-primary underline underline-offset-2">{t("Conditions")}</Link>
                      {" · "}
                      {source(s.url, t("Official page"))}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-sm text-muted">{t("The list isn't complete. Other universities may have a discount too, so check the fees page of each one you like.")}</p>
        </section>

        <div className="grid gap-12 md:grid-cols-2">
          <section aria-labelledby="ask">
            <h2 id="ask" className="font-serif text-2xl font-semibold">{t("Five things to check")}</h2>
            <ul className="mt-4 space-y-2.5 leading-[1.6]">
              {checks.map((c) => (
                <li key={c} className="flex gap-3">
                  <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span className="min-w-0">{t(c)}</span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="apply">
            <h2 id="apply" className="font-serif text-2xl font-semibold">{t("How to apply")}</h2>
            <div className="mt-4 space-y-3 leading-[1.7]">
              <p>{t("For a bachelor's you apply through UCAS, to up to five courses. Applications sent by 13 January 2027 are considered equally. Many courses still take applications after that.")} {source(sources.ucas, "UCAS")}</p>
              <p>{t("You will also need a student visa, so add its cost and the health surcharge to your budget.")} {source(sources.visa, "GOV.UK")}</p>
              <p>
                <Link href="/guides/ucas-personal-statement" className="font-semibold text-primary underline underline-offset-2">{t("How to write the UCAS personal statement")}</Link>
                {" · "}
                <Link href="/money" className="font-semibold text-primary underline underline-offset-2">{t("Work out your budget")}</Link>
                {" · "}
                <Link href="/countries/united-kingdom" className="font-semibold text-primary underline underline-offset-2">{t("Studying in the UK")}</Link>
              </p>
            </div>
          </section>
        </div>

        <Notice>
          {t("Fees may change for everyone. The UK and the EU say they are working towards an agreement on tuition fees by May 2027. Nothing is agreed yet, so plan with today's fees.")} {source(sources.parliament, "House of Commons Library")}
        </Notice>
      </Container>
    </>
  );
}
