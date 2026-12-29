import { uniName } from "@/lib/university-name";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Badge } from "@/components/badge";
import { CompareDrawing, PlanDrawing, SearchDrawing } from "@/components/line-icons";
import Link from "@/components/link";
import { Photo } from "@/components/photo";
import { CountUp } from "@/components/count-up";
import { Marquee } from "@/components/marquee";
import { TabPhoto } from "@/components/tab-photo";
import { ArrowIcon, ArrowSwap, Button, Container, CtaBand } from "@/components/ui";
import { Words, WordSpans } from "@/components/words";
import { getLocale, getT } from "@/i18n/server";
import { posts } from "@/lib/blog";
import { guides } from "@/lib/guides";
import { countries, getUniversity, programmes, universities } from "@/lib/catalog";
import { getCountry } from "@/lib/countries";
import { fields } from "@/lib/fields";
import { formatDate } from "@/lib/format";
import { keyTopics } from "@/lib/key-topics";
import { motion } from "@/lib/motion";
import { cityPhotos } from "@/lib/photos";
import { scoreFormulas } from "@/lib/scores";
import { pageMeta } from "@/lib/seo";

const steps = [
  { Drawing: SearchDrawing, title: "Search or get matched", text: "Filter by country, fee and deadline, or answer a few questions and see what fits you.", href: "/wizard", link: "Find my match" },
  { Drawing: CompareDrawing, title: "Compare what matters", text: "Put up to four programmes side by side: requirements, costs, dates and the main catch.", href: "/compare", link: "Compare programmes" },
  { Drawing: PlanDrawing, title: "Apply with a plan", text: "Get a checklist with documents and dates for each application. You send it yourself, on the official portal.", href: "/dashboard", link: "Open my plan" },
];

const destinations = ["Bulgaria", "Netherlands", "Germany", "United Kingdom", "Italy", "Austria"];

// Any mix of countries; being here says nothing about how good a university is.
const strip = ["sofia-university", "leiden", "charles", "edinburgh", "tu-sofia", "bocconi", "univie", "uppsala", "vtu", "ku-leuven", "lund", "tcd", "jagiellonian", "rug", "mu-plovdiv"];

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
    ...guides.filter((g) => g.closing || g.openAfter || g.compares || g.examDates).map((g) => ({ href: `/guides/${g.slug}`, label: formatDate(g.updated, locale), title: g.content[locale].title })),
    ...posts.slice(0, 1).map((p) => ({ href: `/blog/${p.slug}`, label: formatDate(p.date, locale), title: p.title })),
    ...keyTopics.slice(0, 1).map((k) => ({ href: `/keytopics#${k.slug}`, label: t("Key topic"), title: k.title })),
  ];
  const title = t("Find the university");
  const shown = strip.flatMap((id) => universities.filter((u) => u.id === id && !cityPhotos.has(id)));
  return (
    <>
      <section>
        <Container className="grid gap-10 pb-14 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,46%)] md:gap-6 md:pb-20 md:pt-9">
          <div className="flex min-w-0 flex-col items-start">
            <div className="intro-rise md:mt-3"><Badge>{t("Bulgaria and abroad")}</Badge></div>
            <h1 className="intro-words mt-6 font-serif text-[42px] font-semibold leading-[1.12] md:text-[clamp(44px,4.7vw,64px)]">
              <WordSpans text={title} /> <span className="accent whitespace-nowrap max-md:text-[min(1em,9.3vw)]"><WordSpans text={t("that fits you")} from={title.split(" ").length} /></span>
            </h1>
            <p {...intro(350)} className="intro-rise mt-4 max-w-md text-[17px] leading-[1.55] text-muted">{t("Compare programmes in Bulgaria and abroad, with the official source next to every fee and date we found.")}</p>
            <div {...intro(480)} className="intro-rise mt-7 flex flex-wrap items-center gap-3 md:pr-16">
              <Button href="/wizard">{t("Find my match")}</Button>
              <Link href="/universities" className="group inline-flex min-h-[50px] items-center gap-2 rounded-full px-4 font-semibold hover:text-primary">
                {t("Browse universities")} <ArrowSwap className="h-4 w-4 text-primary" />
              </Link>
            </div>
            <div {...intro(620)} className="intro-rise mt-12 flex flex-wrap items-end gap-x-7 gap-y-5 md:mt-auto">
              <p>
                <CountUp value={programmes.length} className="serif text-[60px] font-medium leading-none tracking-[-0.02em]" />
                <span className="mt-2 block text-[15px] text-muted">{t("Programmes")}</span>
              </p>
              <Link href="/universities" className="mb-1 flex items-center gap-3 rounded-full bg-page py-1.5 pl-2 pr-5 text-[15px] text-muted transition-colors hover:text-primary">
                <span className="flex">
                  {["sofia-university", "univie", "edinburgh"].map((id) => <Photo key={id} id={id} sizes="80px" className="-ml-2 h-9 w-9 rounded-full border-2 border-white first:ml-0" />)}
                </span>
                <span><strong className="font-semibold text-foreground">{universities.length}</strong> {t("universities in {n} countries", { n: countries.length })}</span>
              </Link>
            </div>
          </div>
          <div className="relative">
            <Photo id="home-campus" eager sizes="(min-width: 1220px) 640px, (min-width: 768px) 54vw, 115vw" className="intro-photo parallax h-[380px] rounded-[26px] md:h-[600px]" />
            <div {...intro(550)} className="intro-rise absolute bottom-6 left-0 md:bottom-12 md:-left-[88px]">
              <Photo id="campus-students" sizes="260px" className="h-[130px] w-[170px] rounded-[18px] border-[5px] border-white md:h-[195px] md:w-[250px]" />
            </div>
          </div>
        </Container>
      </section>

      <section className="relative isolate overflow-x-clip !bg-navy text-white">
        <span aria-hidden className="contours absolute inset-0 -z-10 opacity-[0.13]" />
        <Container className="grid gap-12 py-16 md:grid-cols-2 md:gap-x-14 md:py-28">
          <div className="flex flex-col">
            <Photo id="landing-university" sizes="(min-width: 768px) 660px, 118vw" {...motion("expand")} className="parallax h-[320px] rounded-[26px] md:h-[500px]" />
            <dl className="mt-12 grid grid-cols-2 md:mt-auto md:pt-14">
              {[
                { n: sourced, text: t("of programmes have requirements from an official page") },
                { n: withFee, text: t("of programmes have a fee we found on an official page") },
              ].map((x, i) => (
                <div key={x.text} className={`flex flex-col ${i ? "border-l border-white/25 pl-6 md:pl-8" : "pr-6"}`}>
                  <dd className="serif text-[52px] font-medium leading-none md:text-[72px]"><CountUp value={x.n} />%</dd>
                  <dt className="mt-4 max-w-[210px] text-[15px] leading-[1.5] text-white/90">{x.text}</dt>
                  <span aria-hidden {...motion("grow", { delay: 200 + i * 150 })} className="mt-6 block h-[3px] w-full max-w-[210px] bg-white/30"><span style={{ width: `${x.n}%` }} className="block h-full bg-white" /></span>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <div {...motion("fold")}><Badge tone="dark">{t("Independent")}</Badge></div>
            <Words text={t("No university can pay to be shown first")} className="mt-6 max-w-lg font-serif text-[34px] font-semibold leading-[1.12] md:text-[52px]" />
            <div {...motion("fold", { delay: 200 })}>
              <p className="mt-6 max-w-lg text-[17px] leading-[1.6] text-white/90">{t("Next to a requirement, fee or date you'll find the official page it comes from and the day we read it. If we couldn't confirm something, we leave it blank and tell you what to ask.")}</p>
              <Link href="/independence" className="group mt-5 inline-flex items-center gap-2 font-semibold underline underline-offset-4 hover:no-underline">{t("See who pays us")} <ArrowSwap /></Link>
            </div>
            <Photo id="landing-institute" sizes="(min-width: 768px) 660px, 118vw" {...motion("expand", { delay: 150 })} className="parallax mt-12 h-[300px] rounded-[26px] md:-mr-10 md:mt-16 md:h-[440px]" />
          </div>
        </Container>
      </section>

      <section className="!bg-sand">
        <Container className="py-16 md:py-28">
          <div className="grid items-end gap-x-14 gap-y-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Words text={t("From first idea to sent application")} className="max-w-2xl font-serif text-[34px] font-semibold leading-[1.12] md:text-[52px]" />
            <p {...motion("fold", { delay: 200 })} className="max-w-sm text-[17px] leading-[1.55] text-muted">{t("One place for the whole search, with a clear next step each time.")}</p>
          </div>
          {/* The rule above the three steps draws itself from the first to the last. */}
          <div className="relative mt-12 md:mt-16">
            <span aria-hidden {...motion("grow")} className="absolute inset-x-0 -top-2 hidden h-4 md:block"><span className="absolute inset-x-0 top-2 h-px bg-primary" /></span>
            <ol className="grid gap-y-10 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} {...motion("fold", { delay: 150 + i * 180 })} className="relative max-md:border-t max-md:border-primary">
                  <span aria-hidden className="absolute -top-[5px] left-0 h-[9px] w-[9px] rounded-full bg-primary" />
                  <Link href={s.href} className={`group flex h-full flex-col pt-9 md:pb-2 ${i ? "md:border-l md:border-line md:pl-9" : ""} ${i < 2 ? "md:pr-9" : ""}`}>
                    <s.Drawing />
                    <h3 className="mt-8 font-serif text-[25px] font-semibold leading-[1.2] transition-colors group-hover:text-primary">{t(s.title)}</h3>
                    <p className="mb-8 mt-3 max-w-[330px] text-[16px] leading-[1.55] text-muted">{t(s.text)}</p>
                    <span className="mt-auto inline-flex items-center gap-2 font-semibold text-primary">{t(s.link)} <ArrowSwap /></span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section className="relative isolate overflow-x-clip !bg-navy">
        <Photo id="landing-exam" sizes="118vw" className="parallax !absolute inset-0 -z-10 max-md:!relative max-md:h-[260px] [&_img]:object-[50%_70%]" />
        <Container className="py-6 md:py-24">
          <div {...motion("glide", { x: "-60px" })} className="relative isolate max-w-[520px] overflow-clip rounded-[26px] bg-navy p-7 text-white md:p-10">
            <span aria-hidden className="contours absolute inset-0 -z-10 opacity-[0.12]" />
            <Link href="/score" aria-label={t("Work out my score")} className="pulse-ring relative isolate flex h-14 w-14 items-center justify-center rounded-full text-white"><span className="absolute inset-0 -z-[1] rounded-full bg-white" /><ArrowIcon className="h-6 w-6 text-primary" /></Link>
            <h2 className="mt-9 font-serif text-[28px] font-semibold leading-[1.15] sm:text-[34px] md:text-[44px]">{t("Work out your admission score")}</h2>
            <dl className="mt-8 space-y-3 text-[16px]">
              <div className="flex gap-2"><dt className="text-white/85">{t("Universities")}:</dt><dd className="font-semibold">{new Set(scoreFormulas.map((f) => f.universityId)).size}</dd></div>
              <div className="flex gap-2"><dt className="text-white/85">{t("Formulas")}:</dt><dd className="font-semibold">{scoreFormulas.length}</dd></div>
              <div className="flex gap-2"><dt className="text-white/85">{t("You need")}:</dt><dd className="font-semibold">{t("your Matura and diploma grades")}</dd></div>
            </dl>
            <div className="mt-8"><Button href="/score" variant="light" arrow>{t("Work out my score")}</Button></div>
          </div>
        </Container>
      </section>

      <section className="pt-10 md:pt-16">
        <div className="widen relative isolate text-white">
          {/* The photo fades into the page behind the first row of countries. */}
          <div className="relative bg-navy [mask-image:linear-gradient(to_top,transparent_6px,rgb(0_0_0/0.3)_60px,black_134px)] md:[mask-image:linear-gradient(to_top,transparent_12px,rgb(0_0_0/0.3)_105px,black_250px)]">
            <Photo id="landing-court" sizes="118vw" className="parallax h-[380px] md:h-[640px]" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(80deg,rgb(16_48_92/0.72),rgb(24_70_130/0.3)_55%,rgb(24_70_130/0.12))]" />
          </div>
          <Container className="absolute inset-x-0 bottom-[110px] flex flex-wrap items-end justify-between gap-6 md:bottom-[210px]">
            <Words text={t("Where do you want to study?")} className="max-w-3xl font-serif text-[38px] font-semibold leading-[1.08] md:text-[72px]" />
            <Link href="/countries" className="group inline-flex min-h-[50px] items-center gap-2 rounded-full bg-white px-6 font-semibold text-primary">{t("See all countries")} <ArrowSwap /></Link>
          </Container>
        </div>
        <Container className="relative -mt-16 pb-16 md:-mt-36 md:pb-24">
          <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 md:gap-x-6 md:gap-y-8">
            {destinations.map((name, i) => {
              const facts = getCountry(name)!;
              const n = programmes.filter((p) => getUniversity(p.universityId).country === name).length;
              return (
                <li key={name} className={i % 3 === 1 ? "md:translate-y-14" : ""}>
                  <Link href={`/countries/${facts.id}`} className="group block">
                    <TabPhoto large photo={`country-${facts.id}`} title={t(name)} note={n === 1 ? t("1 programme") : t("{n} programmes", { n })} sizes="(min-width: 768px) 420px, 60vw" delay={(i % 3) * 130} className="h-[190px] md:h-[330px]" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section className="overflow-x-clip">
        <Container className="pb-9 pt-6 md:pt-14">
          <div className="grid items-end gap-x-14 gap-y-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Words text={t("Look inside the catalogue")} className="max-w-2xl font-serif text-[34px] font-semibold leading-[1.12] md:text-[52px]" />
            <p {...motion("fold", { delay: 200 })} className="max-w-sm text-[17px] leading-[1.55] text-muted">{t("A few of the {n} universities, in no particular order.", { n: universities.length })}</p>
          </div>
        </Container>
        <Marquee label={t("Universities")}>
          {shown.map((u) => (
            <li key={u.id} className="mr-5 w-[230px] shrink-0 md:w-[300px]">
              <Link href={`/universities/${u.id}`} className="group block">
                <TabPhoto still photo={u.id} title={uniName(u.name, t)} note={`${t(u.city)}, ${t(u.country)}`} sizes="300px" className="h-[220px] md:h-[280px]" />
              </Link>
            </li>
          ))}
        </Marquee>
      </section>

      <section>
        <Container className="pb-16 pt-10 md:pb-28 md:pt-16">
          <h2 {...motion("fold")} className="font-serif text-[24px] font-semibold md:text-[30px]">{t("Browse by subject")}</h2>
          <ul className="mt-6 grid border-t border-foreground sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
            {subjects.map((f, i) => (
              <li key={f.id} {...motion("fold", { delay: (i % 3) * 90 })} className="border-b border-line">
                <Link href={`/universities?view=programmes&field=${f.id}`} className="group flex min-h-[52px] items-center gap-3 py-2 text-[16px] md:min-h-[62px] md:text-[17px] font-semibold hover:text-primary">
                  <span className="min-w-0 flex-1 transition-transform duration-500 ease-[var(--ease)] group-hover:translate-x-2">{t(f.label)}</span>
                  <span className="serif text-[17px] font-medium text-muted">{programmes.filter((p) => p.fieldId === f.id).length}</span>
                  <ArrowSwap className="h-4 w-4 text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="relative isolate !bg-navy text-white">
        <span aria-hidden className="contours absolute inset-0 -z-10 -scale-x-100 opacity-[0.13]" />
        <Container className="py-16 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <Words text={t("Read before you apply")} className="max-w-2xl font-serif text-[34px] font-semibold leading-[1.12] md:text-[52px]" />
            <Link href="/blog" className="group inline-flex min-h-[46px] items-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-primary">{t("View all")} <ArrowSwap /></Link>
          </div>
          <ul className="mt-10 space-y-4 md:mt-14">
            {news.map((x, i) => (
              <li key={x.href} {...motion("glide", { delay: i * 90, x: "70px" })}>
                <Link href={x.href} className="group flex min-h-[80px] items-center gap-x-6 rounded-[18px] border border-white/35 bg-[#3a5b87] px-5 py-4 transition-[background-color,color,border-color,padding] duration-500 ease-[var(--ease)] hover:border-white hover:bg-white hover:pl-8 hover:text-foreground focus-visible:bg-white focus-visible:text-foreground max-md:flex-wrap">
                  <span className="shrink-0 text-[15px] opacity-90 max-md:w-full md:w-[165px]">{x.label}</span>
                  <span className="min-w-0 flex-1 text-[18px] font-semibold leading-snug">{t(x.title)}</span>
                  <span className="flex h-10 shrink-0 items-center justify-center rounded-full bg-white/25 px-3 transition-colors group-hover:bg-primary group-hover:text-white group-focus-visible:bg-primary group-focus-visible:text-white">
                    <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-[15px] font-semibold transition-[max-width,padding] duration-500 ease-[var(--ease)] group-hover:max-w-[120px] group-hover:px-2 md:inline-block">{t("Read more")}</span>
                    <ArrowIcon className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section>
        <Container className="grid gap-12 py-16 md:grid-cols-[minmax(0,42%)_minmax(0,1fr)] md:gap-16 md:py-28">
          <div className="relative self-start md:pb-16 md:pr-16">
            <Photo id="landing-reading-room" sizes="(min-width: 768px) 560px, 118vw" {...motion("expand")} className="parallax h-[300px] rounded-[26px] md:h-[560px]" />
            <div className="float-up absolute bottom-0 right-0 max-md:hidden">
              <Photo id="landing-books" sizes="260px" className="h-[190px] w-[250px] rounded-[18px] border-[6px] border-white" />
            </div>
          </div>
          <div>
            <Words text={t("Frequently asked questions")} className="font-serif text-[34px] font-semibold leading-[1.12] md:text-[52px]" />
            <div {...motion("fold", { delay: 200 })} className="faq mt-8 border-t border-foreground md:mt-10">
              {questions.map((x, i) => (
                <details key={x.q} open={i === 0} name="faq" className="group/faq border-b border-line">
                  <summary className="flex min-h-[80px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[18px] font-semibold transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
                    {t(x.q)}
                    <svg aria-hidden viewBox="0 0 32 32" className="h-9 w-9 shrink-0 rounded-full border border-line text-primary transition-[transform,background-color,color] duration-500 ease-[var(--ease)] group-open/faq:rotate-[225deg] group-open/faq:bg-primary group-open/faq:text-white" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M10.5 16h11M16 10.5v11" />
                    </svg>
                  </summary>
                  <p className="max-w-[560px] pb-7 leading-[1.6] text-muted">{t(x.a)}</p>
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

/** Delay for the parts at the top of the page, which appear by themselves. */
const intro = (delay: number) => ({ style: { "--m-delay": `${delay}ms` } as CSSProperties });
