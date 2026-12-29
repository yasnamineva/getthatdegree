import type { Metadata } from "next";
import Link from "@/components/link";
import { PageHero } from "@/components/hero";
import { Rows } from "@/components/rows";
import { SidePhoto } from "@/components/side-photo";
import { WithTerms } from "@/components/terms";
import { Container, CtaBand } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { apostilleLabels, diplomaRules, diplomaRulesChecked, translationSources, type Need } from "@/lib/diploma-abroad";
import { bulgarianSteps } from "@/lib/documents";
import { formatDate } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

const path = "/diploma-translation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), path, t("Translate and legalise a Bulgarian diploma for abroad"));
}

const papers = [
  { title: "Certificate with your grades so far", text: "For applications before you graduate. Translate it only if the university asks: many accept it with an English version from your school." },
  { title: "Diploma of secondary education", text: "All pages, with the grades. You'll need its translation in June or July, just before most final deadlines." },
  { title: "Certificate for the first stage of upper secondary school (after 10th grade)", text: "Sweden asks for it by name. Other universities may want it because it shows your grades from grades 8 to 10." },
  { title: "Birth certificate", text: "Not for admission, but some cities ask for it when you register your address. Ask your town hall for the multilingual EU form: between EU countries a birth certificate needs no apostille, and the form often replaces a translation." },
  { title: "Your family's income papers", text: "Only for grants and fees that depend on income, mainly in Italy." },
];

const questions = [
  "Is the ministry's certification included in the price, or is this only the agency's stamp?",
  "What does it cost for all the pages of my diploma, not per page?",
  "Which day will it be ready, and what does a faster order cost?",
  "Can I send a scan and get the translation by courier?",
  "Will you spell my name exactly as on my ID card?",
];

const needStyle: Record<Need, string> = { no: "bg-primary/10 text-primary", unlisted: "bg-primary/10 text-primary", some: "bg-amber/20 text-[#7a5616]", usual: "bg-amber/20 text-[#7a5616]", ask: "bg-sand text-foreground" };

export default async function DiplomaTranslationPage() {
  const t = await getT();
  const locale = await getLocale();
  const h2 = "font-serif text-[28px] font-semibold leading-[1.25] md:text-[36px]";
  const out = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">
      {label} ↗
    </a>
  );
  return (
    <>
      <PageHero
        photo="translations-apostilles"
        title={t("Translating and legalising your diploma")}
        lead={t("In most EU countries a translation is enough. See what yours wants before you pay for an apostille you don't need.")}
      />

      <section aria-labelledby="countries">
        <Container className="py-16 md:py-20">
          <h2 id="countries" className={h2}>{t("What each country asks for")}</h2>
          <p className="mt-3 max-w-2xl leading-[1.6] text-muted">
            {t("From official pages, read on {date}. Your university may want something else, so its own page always comes first.", { date: formatDate(diplomaRulesChecked, locale) })}
          </p>
          <div aria-hidden className="mt-10 hidden grid-cols-[1fr_1.6fr_1.6fr] gap-8 border-b border-line pb-3 text-sm font-semibold text-muted md:grid">
            <span>{t("Country")}</span>
            <span>{t("Translation")}</span>
            <span>{t("Apostille")}</span>
          </div>
          <ul className="mt-8 divide-y divide-line border-b border-line max-md:border-t md:mt-0">
            {diplomaRules.map((r) => (
              <li key={r.country} className="grid gap-x-8 gap-y-4 py-6 md:grid-cols-[1fr_1.6fr_1.6fr]">
                <h3 className="text-[19px] font-semibold leading-snug">
                  <Link href={`/countries/${r.countryId}`} className="hover:text-primary">{t(r.country)}</Link>
                </h3>
                <div className="leading-[1.6]">
                  <p className="font-semibold first-letter:uppercase">{t(r.language)}</p>
                  <p className="mt-1 text-muted">{t(r.translation)}</p>
                </div>
                <div className="leading-[1.6]">
                  <p>
                    <span className="sr-only">{t("Apostille")}: </span>
                    <span className={`inline-block rounded-[6px] px-2.5 py-0.5 text-sm font-semibold ${needStyle[r.apostille]}`}>{t(apostilleLabels[r.apostille])}</span>
                  </p>
                  <p className="mt-1.5 text-muted">{t(r.apostilleNote)}</p>
                  <p className="mt-1.5 text-sm">{out(r.source.url, r.source.label)}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 max-w-3xl leading-[1.6] text-muted">
            <WithTerms text={t("In Romania, Croatia, Slovenia and Cyprus the bigger question is recognition of your diploma. Read how it works on the country's page.")} />
          </p>
        </Container>
      </section>

      <section className="navy-band text-white" aria-labelledby="order">
        <Container className="py-16 md:py-20">
          <h2 id="order" className={h2}>{t("Do it in this order")}</h2>
          <p className="mt-3 max-w-2xl leading-[1.6] text-white/80">{t("If you translate first and then need an apostille, you pay for a second translation.")}</p>
          <div className="mt-10">
            <Rows dark ordered items={bulgarianSteps.map((s) => ({ note: t(s.when), title: t(s.title), text: <WithTerms dark text={t(s.detail)} /> }))} />
          </div>
          <p className="mt-6 text-sm text-white/80">
            {t("State fees and times")}:{" "}
            <a href={translationSources.apostille.url} target="_blank" rel="noreferrer" className="font-semibold text-white underline underline-offset-2">{t(translationSources.apostille.label)} ↗</a>
            {" · "}
            <a href={translationSources.apostilleOnline.url} target="_blank" rel="noreferrer" className="font-semibold text-white underline underline-offset-2">apostille.bg ↗</a>
          </p>
        </Container>
      </section>

      <section aria-labelledby="papers">
        <Container className="grid gap-12 py-16 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-16 md:py-20">
          <div>
            <h2 id="papers" className={h2}>{t("Which papers you may need to translate")}</h2>
            <div className="mt-8">
              <Rows items={papers.map((p) => ({ title: t(p.title), text: t(p.text) }))} />
            </div>
          </div>
          <div className="md:sticky md:top-28 md:self-start">
            <SidePhoto photo="documents" className="h-[260px] md:h-[380px]" />
          </div>
        </Container>
      </section>

      <section className="bg-sand" aria-labelledby="price">
        <Container className="grid gap-12 py-16 md:grid-cols-2 md:gap-16 md:py-20">
          <div>
            <h2 id="price" className={h2}>{t("What it costs")}</h2>
            <div className="mt-5 space-y-4 leading-[1.7]">
              <p>{t("In December 2026 we read the price lists of seven Bulgarian agencies. For a school diploma they ask from about €32 to €83 for a certified translation, and often more than €90 with an apostille included. A fast order costs more.")}</p>
              <p>{t("These are the agencies' own prices, and they don't all include the same things. We have no agreement with any of them and don't earn anything if you order.")}</p>
              <p>{t("You don't have to travel to Sofia. Many agencies take a scan online or the original by courier, and they go to the ministry for you.")}</p>
            </div>
          </div>
          <div>
            <h2 className={h2}>{t("Ask the agency first")}</h2>
            <ul className="mt-5 space-y-3 leading-[1.6]">
              {questions.map((q) => (
                <li key={q} className="flex gap-3">
                  <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span className="min-w-0">{t(q)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <CtaBand
        title={t("See the whole way to university")}
        lead={t("Every step in Bulgaria and abroad, from choosing your matura to enrolling.")}
        actions={[
          { label: t("Open the guide"), href: "/nextsteps" },
          { label: t("My documents"), href: "/documents" },
        ]}
      />
    </>
  );
}
