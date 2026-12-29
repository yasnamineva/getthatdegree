import type { Metadata } from "next";
import Link from "@/components/link";
import { PageHero } from "@/components/hero";
import { Container, CtaBand, Notice, SectionHeading } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { addOns, exclusions, getPackage, upgradePrice } from "@/lib/packages";
import { PackageCards } from "./package-cards";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/packages", t("Packages"));
}

const situations = [
  { need: "Only Bulgarian universities", pick: "Free", why: "There is no limit on the number of programmes." },
  { need: "Bulgaria and one other country", pick: "Free", why: "For example, Bulgaria and the Netherlands." },
  { need: "Two or more countries abroad", pick: "Plus", why: "For example, the Netherlands and Germany in the same year." },
  { need: "You want a person to check the work", pick: "Guided", why: "An adviser looks at the shortlist, a letter and a full application." },
];

const faqs = [
  {
    q: "What does \"one country abroad at a time\" mean?",
    a: "On Free, all your current applications outside Bulgaria are in the same country. If you remove them, or mark them as withdrawn or not successful, you can start in another country.",
  },
  {
    q: "Can I upgrade later?",
    a: "Yes. If you move from Plus to Guided, you pay only the difference, €{price}.",
  },
  {
    q: "How long is a package valid?",
    a: "One admissions cycle, normally up to 12 months. If you defer, an extension policy applies.",
  },
  {
    q: "Do you send the application for me?",
    a: "No. You send it yourself on the official portal. We help you prepare it and keep track of the dates.",
  },
  {
    q: "Do you guarantee admission?",
    a: "No. Admission decisions are made by universities. We help you apply accurately and on time.",
  },
];

export default async function PackagesPage() {
  const t = await getT();
  return (
    <>
      <PageHero photo="library-group" title={t("Packages")} lead={t("Searching and planning are free. Pay once only if you want to apply in several countries or have a person check the work.")} />

      <Container className="py-16 md:py-20">
        <PackageCards />
        <div className="mt-6">
          <Notice>
            {t("Payments aren't switched on yet. Choosing a package here costs nothing and only changes what you can do in this browser. Adviser services can't be booked yet. Prices are final, with all taxes included, and may change before we start.")}
          </Notice>
        </div>
      </Container>

      <section className="bg-sand">
        <Container className="py-16 md:py-20">
          <SectionHeading title={t("Which one do you need?")} />
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {situations.map((s) => (
              <div key={s.need} className="grid gap-1 py-4 md:grid-cols-[1fr_120px_1.3fr] md:gap-6">
                <dt className="font-semibold">{t(s.need)}</dt>
                <dd className="font-bold text-primary">{t(s.pick)}</dd>
                <dd className="text-muted">{t(s.why)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-w-2xl leading-[1.6]">
            {t("Universities don't pay us, so these prices are how we plan to earn money.")}{" "}
            <Link href="/independence" className="font-semibold text-primary underline underline-offset-2">
              {t("Read who pays us")}
            </Link>
          </p>
        </Container>
      </section>

      <Container className="grid gap-12 py-16 md:grid-cols-2 md:py-20">
        <div>
          <SectionHeading title={t("One service at a time")} lead={t("If you need one check and not the whole Guided package.")} />
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {addOns.map((a) => (
              <li key={a.name} className="flex justify-between gap-4 py-3">
                <span>{t(a.name)}</span>
                <span className="shrink-0 font-bold">{a.price}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionHeading title={t("What the price leaves out")} lead={t("Third-party costs are paid directly and are never part of a package price.")} />
          <ul className="mt-8 list-disc space-y-3 pl-5 marker:text-plum">
            {exclusions.map((e) => (
              <li key={e}>{t(e)}</li>
            ))}
          </ul>
        </div>
      </Container>

      <Container className="pb-6">
        <SectionHeading title={t("Questions")} />
        <div className="mt-8 divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif font-bold">
                {t(f.q)}
                <span aria-hidden className="text-primary transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-muted">{t(f.a, { price: upgradePrice(getPackage("plus"), getPackage("guided")) })}</p>
            </details>
          ))}
        </div>
      </Container>

      <CtaBand
        title={t("Start free and decide later.")}
        actions={[
          { label: t("Create free profile"), href: "/signup" },
          { label: t("Find programmes"), href: "/universities" },
        ]}
      />
    </>
  );
}
