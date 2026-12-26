import type { Metadata } from "next";
import { Badge } from "@/components/badge";
import { CompareDrawing, PlanDrawing, SearchDrawing } from "@/components/line-icons";
import Link from "@/components/link";
import { Photo } from "@/components/photo";
import { ArrowIcon, Button, Container, CtaBand, DiagonalArrow } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { posts } from "@/lib/blog";
import { countries, getUniversity, programmes, universities } from "@/lib/catalog";
import { getCountry } from "@/lib/countries";
import { fields } from "@/lib/fields";
import { formatDate } from "@/lib/format";
import { keyTopics } from "@/lib/key-topics";
import { scoreFormulas } from "@/lib/scores";
import { pageMeta } from "@/lib/seo";

const steps = [
  { Drawing: SearchDrawing, title: "Search or get matched", text: "Filter by country, fee and deadline, or answer a few questions and see what fits you.", href: "/wizard", link: "Find my match" },
  { Drawing: CompareDrawing, title: "Compare what matters", text: "Put up to four programmes side by side: requirements, costs, dates and the main catch.", href: "/compare", link: "Compare programmes" },
  { Drawing: PlanDrawing, title: "Apply with a plan", text: "Get a checklist with documents and dates for each application. You send it yourself, on the official portal.", href: "/dashboard", link: "Open my plan" },
];

const destinations = ["Bulgaria", "Netherlands", "Germany", "United Kingdom", "Italy", "Austria"];

const questions = [
  { q: "Is GetThatDegree free?", a: "Searching, comparing and planning are free, for all Bulgarian universities and one country abroad at a time. You pay only if you want to apply in several countries or have a person check your work." },
  { q: "Do universities pay you?", a: "No. A university can't pay to appear higher, to be recommended or to invite you." },
  { q: "Where does the information come from?", a: "From the universities' own pages. Next to a requirement, fee or date you'll find the page and the day we read it. We read those pages again at least once a month." },
  { q: "Do you send my application?", a: "No. You send it yourself on the official portal. We give you the list of documents and dates." },
  { q: "Can you tell me if I'll get in?", a: "No one can promise that. We show whether you meet the published requirements and, for some Bulgarian programmes, the lowest scores from past years." },
];

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "", t("GetThatDegree: find a university in Bulgaria or abroad"));
}

const share = (n: number) => Math.round((n / programmes.length) * 100);

export default async function Home() {
  const t = await getT();
  const locale = await getLocale();
  const used = new Set(programmes.map((p) => p.fieldId));
  const subjects = fields.filter((f) => used.has(f.id));
  const sourced = share(programmes.filter((p) => p.record?.requirements.some((r) => r.status === "sourced")).length);
  const withFee = share(programmes.filter((p) => p.record?.fees.some((f) => f.status === "sourced" && f.amount !== null)).length);
  const news = [
    ...posts.slice(0, 3).map((p) => ({ href: `/blog/${p.slug}`, label: formatDate(p.date, locale), title: p.title })),
    ...keyTopics.slice(0, 2).map((k) => ({ href: `/keytopics#${k.slug}`, label: t("Key topic"), title: k.title })),
  ];
  return (
    <>
      <section>
        <Container className="grid gap-10 pb-14 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,46%)] md:gap-6 md:pb-16 md:pt-9">
          <div className="flex min-w-0 flex-col items-start">
            <div className="md:mt-3"><Badge>{t("Bulgaria and abroad")}</Badge></div>
            <h1 className="mt-6 font-serif text-[42px] font-semibold leading-[1.12] md:text-[clamp(44px,4.7vw,64px)]">
              {t("Find the university")} <span className="accent md:whitespace-nowrap">{t("that fits you")}</span>
            </h1>
            <p className="mt-4 max-w-md text-[17px] leading-[1.55] text-muted">{t("Compare programmes in Bulgaria and abroad, with the official source next to every fee and date we found.")}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3 md:pr-16">
              <Button href="/wizard">{t("Find my match")}</Button>
              <Link href="/universities" className="inline-flex min-h-[50px] items-center gap-2 rounded-full px-4 font-semibold hover:text-primary">
                <svg aria-hidden viewBox="0 0 20 20" className="h-5 w-5 text-primary" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M3 17V8l7-4 7 4v9M3 17h14M8 17v-4h4v4M10 8.2v.1" strokeLinecap="round" /></svg>
                {t("Browse universities")}
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap items-end gap-x-7 gap-y-5 md:mt-auto">
              <p>
                <span className="block text-[52px] font-medium leading-none tracking-[-0.04em]">{programmes.length}</span>
                <span className="mt-2 block text-[15px] text-muted">{t("Programmes")}</span>
              </p>
              <Link href="/universities" className="mb-1 flex items-center gap-3 rounded-full bg-page py-1.5 pl-2 pr-5 text-[15px] text-muted hover:text-primary">
                <span className="flex">
                  {["sofia-university", "univie", "edinburgh"].map((id) => <Photo key={id} id={id} sizes="80px" className="-ml-2 h-9 w-9 rounded-full border-2 border-white first:ml-0" />)}
                </span>
                <span><strong className="font-semibold text-foreground">{universities.length}</strong> {t("universities in {n} countries", { n: countries.length })}</span>
              </Link>
            </div>
          </div>
          <div className="relative">
            <Photo id="landing-college" eager sizes="(min-width: 1220px) 560px, (min-width: 768px) 46vw, 100vw" className="h-[380px] rounded-[26px] md:h-[600px]" />
            <Photo id="landing-student" sizes="260px" className="!absolute bottom-6 left-0 h-[130px] w-[170px] rounded-[18px] border-[5px] border-white md:bottom-10 md:-left-[88px] md:h-[195px] md:w-[250px]" />
          </div>
        </Container>
      </section>

      <section className="!bg-navy text-white">
        <Container className="grid gap-12 py-16 md:grid-cols-2 md:gap-x-14 md:py-20">
          <div className="flex flex-col">
            <Photo id="landing-university" sizes="(min-width: 768px) 560px, 100vw" className="rounded-[26px] h-[320px] md:h-[500px]" />
            <dl className="mt-12 grid grid-cols-2 md:mt-auto md:pt-14">
              {[
                { n: sourced, text: t("of programmes have requirements from an official page") },
                { n: withFee, text: t("of programmes have a fee we found on an official page") },
              ].map((x, i) => (
                <div key={x.text} className={`flex flex-col ${i ? "border-l border-white/25 pl-6 md:pl-8" : "pr-6"}`}>
                  <dd className="text-[46px] font-medium leading-none tracking-[-0.03em] md:text-[60px]">{x.n}%</dd>
                  <dt className="mt-4 max-w-[210px] text-[15px] leading-[1.5] text-white/90">{x.text}</dt>
                  <span aria-hidden className="mt-6 block h-[3px] w-full max-w-[210px] rounded-full bg-white/30"><span className="block h-full rounded-full bg-white" style={{ width: `${x.n}%` }} /></span>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <Badge tone="dark">{t("Independent")}</Badge>
            <h2 className="mt-6 max-w-lg font-serif text-[32px] font-semibold leading-[1.15] md:text-[44px]">{t("No university can pay to be shown first")}</h2>
            <p className="mt-5 max-w-lg text-[17px] leading-[1.6] text-white/90">{t("Next to a requirement, fee or date you'll find the official page it comes from and the day we read it. If we couldn't confirm something, we leave it blank and tell you what to ask.")}</p>
            <Link href="/independence" className="mt-5 inline-flex items-center gap-2 font-semibold underline underline-offset-4 hover:no-underline">{t("See who pays us")} <DiagonalArrow /></Link>
            <Photo id="landing-institute" sizes="(min-width: 768px) 560px, 100vw" className="mt-12 rounded-[26px] h-[300px] md:h-[440px]" />
          </div>
        </Container>
      </section>

      <section className="!bg-sand">
        <Container className="py-16 md:py-24">
          <Intro badge={t("How it works")} title={t("From first idea to sent application")} lead={t("One place for the whole search, with a clear next step each time.")} />
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className={`flex flex-col rounded-[26px] border bg-white p-4 pt-9 text-center ${i === 1 ? "border-primary" : "border-transparent"}`}>
                <s.Drawing />
                <h3 className="mx-auto mt-6 max-w-[230px] font-serif text-[24px] font-semibold leading-[1.2]">{t(s.title)}</h3>
                <p className="mx-auto mb-8 mt-4 max-w-[290px] text-[15px] leading-[1.55] text-muted">{t(s.text)}</p>
                <Link href={s.href} className={`mt-auto inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition-colors ${i === 1 ? "bg-primary text-white hover:bg-primary-hover" : "bg-page text-primary hover:bg-primary hover:text-white"}`}>
                  {t(s.link)} <DiagonalArrow className="h-3.5 w-3.5" />
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="relative isolate !bg-navy">
        <Photo id="landing-exam" sizes="100vw" className="!absolute inset-0 -z-10 max-md:!relative max-md:h-[260px] [&_img]:object-[50%_70%]" />
        <Container className="py-6 md:py-20">
          <div className="max-w-[520px] rounded-[26px] border border-white/40 bg-navy/95 p-7 text-white md:p-9">
            <Link href="/score" aria-label={t("Work out my score")} className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-primary hover:bg-page"><ArrowIcon className="h-6 w-6" /></Link>
            <h2 className="mt-9 font-serif text-[26px] sm:text-[32px] font-semibold leading-[1.15] md:text-[42px]">{t("Work out your admission score")}</h2>
            <dl className="mt-8 space-y-3 text-[16px]">
              <div className="flex gap-2"><dt className="text-white/85">{t("Universities")}:</dt><dd className="font-semibold">{new Set(scoreFormulas.map((f) => f.universityId)).size}</dd></div>
              <div className="flex gap-2"><dt className="text-white/85">{t("Formulas")}:</dt><dd className="font-semibold">{scoreFormulas.length}</dd></div>
              <div className="flex gap-2"><dt className="text-white/85">{t("You need")}:</dt><dd className="font-semibold">{t("your Matura and diploma grades")}</dd></div>
            </dl>
            <div className="mt-8"><Button href="/score" variant="light">{t("Work out my score")}</Button></div>
          </div>
        </Container>
      </section>

      <section className="relative isolate !bg-navy">
        <Photo id="landing-lawn" sizes="100vw" className="h-[280px] md:h-[520px]" />
        <span aria-hidden className="absolute inset-0 bg-black/25" />
        <Link href="/countries" className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 whitespace-nowrap font-semibold text-white">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-primary shadow-[0_0_0_10px_rgba(255,255,255,0.25)] transition-transform hover:scale-105 motion-reduce:transform-none"><ArrowIcon className="h-7 w-7" /></span>
          <span className="mt-2 rounded-full bg-black/55 px-4 py-1.5 text-[15px]">{t("See all countries")}</span>
        </Link>
      </section>

      <section className="!bg-sand">
        <Container className="py-16 md:py-24">
          <Intro badge={t("Countries")} title={t("Where do you want to study?")} />
          <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
            {destinations.map((name, i) => {
              const facts = getCountry(name)!;
              const n = programmes.filter((p) => getUniversity(p.universityId).country === name).length;
              return (
                <li key={name} className={i < 2 ? "col-span-2" : ""}>
                  <Link href={`/countries/${facts.id}`} className={`group flex h-full flex-col rounded-[24px] p-3 ${i === 0 ? "bg-navy text-white" : "bg-white"}`}>
                    <Photo id={`country-${facts.id}`} sizes={i < 2 ? "(min-width: 768px) 580px, 100vw" : "(min-width: 768px) 290px, 50vw"} className={`rounded-[16px] ${i < 2 ? "h-[210px] md:h-[270px]" : "h-[120px] md:h-[170px]"}`} />
                    <span className="flex items-end justify-between gap-2 px-2 pb-2 pt-4">
                      <span>
                        <span className={`block font-serif font-semibold leading-tight ${i < 2 ? "text-[24px]" : "text-[18px]"}`}>{t(name)}</span>
                        <span className={`mt-1 block text-[14px] ${i === 0 ? "text-white/90" : "text-muted"}`}>{n === 1 ? t("1 programme") : t("{n} programmes", { n })}</span>
                      </span>
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${i === 0 ? "bg-white/20" : "bg-page text-primary group-hover:bg-primary group-hover:text-white"}`}><DiagonalArrow /></span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <h3 className="mt-14 text-center font-serif text-[22px] font-semibold">{t("Browse by subject")}</h3>
          <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
            {subjects.map((f) => (
              <li key={f.id}>
                <Link href={`/universities?view=programmes&field=${f.id}`} className="block rounded-full border border-line bg-white px-4 py-2 text-[15px] hover:border-primary hover:text-primary">{t(f.label)}</Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="!bg-navy text-white">
        <Container className="py-16 md:py-20">
          <Badge tone="solid">{t("Guides")}</Badge>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-[30px] font-semibold leading-[1.15] md:text-[42px]">{t("Read before you apply")}</h2>
            <Link href="/blog" className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-primary hover:bg-page">{t("View all")} <ArrowIcon className="h-4 w-4" /></Link>
          </div>
          <ul className="mt-9 space-y-4">
            {news.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className="group flex min-h-[74px] items-center gap-x-6 rounded-[16px] border border-white/35 bg-white/15 px-5 py-4 transition-colors hover:border-white hover:bg-white hover:text-foreground focus-visible:bg-white focus-visible:text-foreground max-md:flex-wrap">
                  <span className="shrink-0 text-[15px] opacity-90 max-md:w-full md:w-[130px]">{x.label}</span>
                  <span className="min-w-0 flex-1 text-[17px] font-semibold leading-snug">{t(x.title)}</span>
                  <span className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-white/25 px-3 group-hover:bg-primary group-hover:px-5 group-hover:text-white group-focus-visible:bg-primary group-focus-visible:text-white">
                    <ArrowIcon className="h-4 w-4" /><span className="hidden text-[15px] font-semibold md:group-hover:inline">{t("Read more")}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section>
        <Container className="py-16 md:py-24">
          <Intro badge={t("Questions")} title={t("Frequently asked questions")} />
          <div className="mt-12 grid gap-8 md:grid-cols-[minmax(0,44%)_minmax(0,1fr)]">
            <div className="grid grid-cols-2 gap-4 self-start md:grid-cols-1">
              <Photo id="landing-books" sizes="(min-width: 768px) 520px, 50vw" className="h-[190px] rounded-[26px] md:h-[272px]" />
              <Photo id="landing-reading-room" sizes="(min-width: 768px) 520px, 50vw" className="h-[190px] rounded-[26px] md:h-[272px]" />
            </div>
            <div>
              {questions.map((x, i) => (
                <details key={x.q} open={i === 0} name="faq" className="group border-b border-line open:border open:border-line open:bg-sand">
                  <summary className="flex min-h-[76px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                    {t(x.q)}
                    <svg aria-hidden viewBox="0 0 32 32" className="h-8 w-8 shrink-0 rounded-full border border-line bg-white text-primary" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M11 16h10" /><path d="M16 11v10" className="group-open:hidden" />
                    </svg>
                  </summary>
                  <p className="max-w-[560px] px-5 pb-6 leading-[1.6] text-muted">{t(x.a)}</p>
                </details>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        photo="landing-caps"
        title={t("Not sure where to start?")}
        lead={t("Answer a few questions about your grades, budget and plans. You'll get programmes with the reasons they fit.")}
        actions={[{ label: t("Find my match"), href: "/wizard" }]}
      />
    </>
  );
}

function Intro({ badge, title, lead }: { badge: string; title: string; lead?: string }) {
  return (
    <div className="text-center">
      <Badge>{badge}</Badge>
      <h2 className="mx-auto mt-5 max-w-2xl font-serif text-[32px] font-bold leading-[1.15] md:text-[46px]">{title}</h2>
      {lead && <p className="mx-auto mt-4 max-w-xl text-[17px] leading-[1.55] text-muted">{lead}</p>}
    </div>
  );
}
