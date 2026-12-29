import type { Metadata } from "next";
import Link from "@/components/link";
import { PageHero } from "@/components/hero";
import { Rows } from "@/components/rows";
import { SidePhoto } from "@/components/side-photo";
import { WithTerms } from "@/components/terms";
import { Container, CtaBand } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { formatDate } from "@/lib/format";
import { alreadyExplained, terms, type Term } from "@/lib/glossary";
import { maturaSource } from "@/lib/matura";
import { processCountries } from "@/lib/process";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/nextsteps", t("How to apply to university: step by step"));
}

type Step = { when: string; title: string; text: string; link?: { label: string; href: string } };

const inBulgaria: Step[] = [
  { when: "By the end of January", title: "Find out what your score is made of", text: "Each university has its own formula for each speciality: which maturas and exams count, which diploma grades, and with what weight. This decides which second matura you should take.", link: { label: "Work out your score", href: "/score" } },
  { when: "4 to 19 February", title: "Sign up for the maturas at school", text: "Bulgarian Language and Literature is compulsory, and you choose the second one. In a vocational school the second is the exam for your profession. You can add extra maturas if they raise your score." },
  { when: "February to June", title: "Sign up for entrance exams, if you need them", text: "Medicine, law, architecture and the arts often have their own exams. Many universities also hold early exams from February, so you can try more than once. Each university has its own sign-up and fee.", link: { label: "Dates by university", href: "/guides/entrance-exam-dates" } },
  { when: "19 and 21 May", title: "Sit the two compulsory maturas", text: "Both start at 8:30. Extra maturas are from 26 May to 2 June, and the results come out by 10 June." },
  { when: "June", title: "Collect your diploma", text: "Check every name and grade before you leave the school. You also need the certificate for the first stage of upper secondary school, which you got after 10th grade." },
  { when: "June to early July", title: "Apply to each university and order your specialities", text: "Sitting an exam isn't the same as applying. You enter your diploma, pay the ranking fee and put your specialities in order. Put the one you want most first, even if your score looks too low for it." },
  { when: "July", title: "Follow the rankings", text: "Got your first choice? Enrol now. Got a lower one? You can enrol, or stay in the next ranking by handing in your original diploma. If you do neither, you lose the place. You usually have only a few days." },
  { when: "July to September", title: "Enrol", text: "Bring the original diploma, the certificate from 10th grade, your ID card, photos and the first semester fee. If you weren't ranked, look for places left after the last ranking, or at the August matura session." },
];

const abroad: Step[] = [
  { when: "September to January", title: "Choose the country, then the programme", text: "The deadline depends on the country. Some close in January, long before your maturas. Check three things: does it accept a Bulgarian diploma, which subjects and grades does it want, and what does it cost.", link: { label: "Find programmes", href: "/universities" } },
  { when: "Before you apply", title: "Take the language test and any admission test", text: "Book early, because places run out and results take days or weeks. First check whether your English grade or matura is enough: some universities accept it.", link: { label: "Tests and what they are for", href: "/tests" } },
  { when: "Before you apply", title: "Collect your documents", text: "You don't have a diploma yet, so you apply with a certificate from school with your grades so far. Ask whether it needs a translation. For Germany the translation must be certified by the Foreign Ministry.", link: { label: "Translation and apostille by country", href: "/diploma-translation" } },
  { when: "3 to 4 weeks before the deadline", title: "Write the letter and ask for the reference", text: "Many programmes want a motivation letter, and the UK also needs a reference from a teacher. Give your teacher at least two weeks.", link: { label: "Guides with examples", href: "/guides" } },
  { when: "At least a week before the deadline", title: "Send the application", text: "Portals slow down on the last day. Often there are two steps: the national system and then the university's own portal. Keep every confirmation email." },
  { when: "February to July", title: "Reply to your offers", text: "Most offers are conditional: you must reach certain matura grades or send a language certificate. Each offer has a date to reply by. If you miss it, you lose the place.", link: { label: "Compare your offers", href: "/offers" } },
  { when: "June and July", title: "Send your final diploma", text: "Results come out by 10 June and some deadlines are in early July. Book a translator in May and tell the university at once if your school is late with the diploma." },
  { when: "May to September", title: "Arrange housing, money and insurance", text: "Look for a room as soon as you have an offer. Get the free European Health Insurance Card, and a visa if you're going to the UK or outside Europe.", link: { label: "Checklist before you leave", href: "/departure" } },
];

const mistakes = [
  { title: "Taking the wrong second matura", text: "Some specialities don't count every subject. You find out in July, when it can't be changed." },
  { title: "Thinking that Studielink or uni-assist is the whole application", text: "After them there is often a second step with the university. Without it you aren't considered." },
  { title: "Paying for papers nobody asked for", text: "Most EU universities don't want an apostille. Read the page first." },
  { title: "Betting on one place", text: "Applying abroad doesn't stop you from applying in Bulgaria. Bulgarian rankings are in July, after most answers from abroad." },
];

const groups: { id: Term["group"]; title: string }[] = [
  { id: "bulgaria", title: "In Bulgaria" },
  { id: "documents", title: "Documents" },
  { id: "abroad", title: "Applying abroad" },
  { id: "money", title: "Money and insurance" },
];

export default async function NextStepsPage() {
  const t = await getT();
  const locale = await getLocale();
  const h2 = "scroll-mt-28 font-serif text-[28px] font-semibold leading-[1.25] md:text-[38px]";
  // Explained once per part of the page, not at every mention.
  const inBulgariaSkip = alreadyExplained(inBulgaria.map((s) => t(s.text)), locale);
  const abroadSkip = alreadyExplained(abroad.map((s) => t(s.text)), locale);
  const rows = (steps: Step[], skip: string[][], dark = false) =>
    steps.map((s, i) => ({
      note: t(s.when),
      title: t(s.title),
      text: (
        <>
          <WithTerms dark={dark} text={t(s.text)} skip={skip[i]} />
          {s.link && (
            <>
              {" "}
              <Link href={s.link.href} className={`font-semibold underline underline-offset-2 ${dark ? "text-white" : "text-primary"}`}>
                {t(s.link.label)}
              </Link>
            </>
          )}
        </>
      ),
    }));

  return (
    <>
      <PageHero
        photo="graduate-path"
        title={t("How to apply to university")}
        lead={t("All the steps for a student finishing school in Bulgaria in 2027: at home, abroad or both at once.")}
      />

      <section aria-labelledby="bulgaria">
        <Container className="grid gap-10 py-16 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-16 md:py-20">
          <div>
            <h2 id="bulgaria" className={h2}>{t("Applying in Bulgaria")}</h2>
            <p className="mt-3 leading-[1.6] text-muted">{t("You apply to each university separately, and most places are given out in July.")}</p>
            <div className="mt-8"><Rows ordered items={rows(inBulgaria, inBulgariaSkip)} /></div>
            <p className="mt-5 text-sm text-muted">
              {t("Matura dates")}:{" "}
              <a href={maturaSource.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">
                {t("Order of the Minister of Education of 31 August 2026")} ↗
              </a>
              {". "}
              {t("Ranking dates differ by university.")}
            </p>
          </div>
          <div className="md:sticky md:top-28 md:self-start"><SidePhoto photo="country-bulgaria" className="h-[280px] md:h-[520px]" /></div>
        </Container>
      </section>

      <section className="navy-band text-white" aria-labelledby="abroad">
        <Container className="grid gap-10 py-16 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16 md:py-20">
          <div className="order-2 md:sticky md:top-28 md:order-1 md:self-start"><SidePhoto photo="country-netherlands" className="h-[280px] md:h-[520px]" /></div>
          <div className="order-1 md:order-2">
            <h2 id="abroad" className={h2}>{t("Applying abroad")}</h2>
            <p className="mt-3 leading-[1.6] text-white/80">{t("You apply with your grades so far and send your diploma in summer.")}</p>
            <div className="mt-8"><Rows dark ordered items={rows(abroad, abroadSkip, true)} /></div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="countries">
        <Container className="py-16 md:py-20">
          <h2 id="countries" className={h2}>{t("How it works in each country")}</h2>
          <p className="mt-3 max-w-2xl leading-[1.6] text-muted">{t("Open a country to see its application system and every step in order. Dates are for starting in autumn 2027.")}</p>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {processCountries.map(({ country, countryId, by, route }) => {
              const skip = alreadyExplained([route.description, ...route.steps.map((s) => s.detail)].map((x) => t(x)), locale);
              return (
              <details key={country} className="group py-1">
                <summary className="grid cursor-pointer list-none grid-cols-[1fr_24px] items-center gap-x-6 gap-y-1 py-4 md:grid-cols-[220px_1fr_24px] [&::-webkit-details-marker]:hidden">
                  <span className="text-[19px] font-semibold leading-snug group-open:text-primary">{t(country)}</span>
                  <span className="order-3 col-span-2 text-muted md:order-none md:col-span-1">{t(by)}</span>
                  <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6 text-primary transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9.5l6 6 6-6" /></svg>
                </summary>
                <div className="grid gap-8 pb-8 pt-2 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14">
                  <div className="space-y-4 leading-[1.65]">
                    <p className="font-semibold">{t(route.name)}</p>
                    <p><WithTerms text={t(route.description)} /></p>
                    <p><span className="font-semibold">{t("How choices work")}:</span> {t(route.choices)}</p>
                    <p><span className="font-semibold">{t("Fees")}:</span> {t(route.fees)}</p>
                    <p className="text-sm">
                      <a href={route.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">{t("Official page")} ↗</a>
                      {" · "}
                      <Link href={`/countries/${countryId}`} className="font-semibold text-primary underline underline-offset-2">{t("More about {country}", { country: t(country) })}</Link>
                    </p>
                  </div>
                  <ol className="space-y-5">
                    {route.steps.map((s, i) => (
                      <li key={s.id} className="border-l-2 border-primary/25 pl-5">
                        <h3 className="font-semibold leading-snug">{t(s.title)}</h3>
                        <p className="mt-1 leading-[1.6] text-muted"><WithTerms text={t(s.detail)} skip={skip[i + 1]} /></p>
                      </li>
                    ))}
                  </ol>
                </div>
              </details>
              );
            })}
          </div>
          <p className="mt-5 text-sm text-muted">
            {t("Rules read on the official pages on {date}. In Austria, Belgium, the Czech Republic, Hungary, Poland and Romania each university takes applications itself, so follow its own page.", { date: formatDate(processCountries[0].route.lastVerified, locale) })}
          </p>
        </Container>
      </section>

      <section className="bg-sand" aria-labelledby="mistakes">
        <Container className="grid gap-10 py-16 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16 md:py-20">
          <h2 id="mistakes" className={h2}>{t("Four mistakes that cost a place")}</h2>
          <Rows items={mistakes.map((m) => ({ title: t(m.title), text: <WithTerms text={t(m.text)} /> }))} />
        </Container>
      </section>

      <section aria-labelledby="words">
        <Container className="py-16 md:py-20">
          <h2 id="words" className={h2}>{t("Words you'll meet")}</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {groups.map((g) => (
              <details key={g.id} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[19px] font-semibold group-open:text-primary [&::-webkit-details-marker]:hidden">
                  {t(g.title)}
                  <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-primary transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9.5l6 6 6-6" /></svg>
                </summary>
                <dl className="grid gap-x-14 gap-y-7 pb-8 pt-2 md:grid-cols-2">
                  {terms.filter((x) => x.group === g.id).map((x) => (
                    <div key={x.id}>
                      <dt className="font-semibold">{t(x.label)}</dt>
                      <dd className="mt-1 leading-[1.6] text-muted">{t(x.text)}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        title={t("Get these steps with your own dates")}
        lead={t("Pick a programme and start an application. You get a checklist with its deadlines, and nothing is sent to the university.")}
        actions={[
          { label: t("Find programmes"), href: "/universities" },
          { label: t("Create free profile"), href: "/signup" },
        ]}
      />
    </>
  );
}
