import { uniName } from "@/lib/university-name";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SourceLine } from "@/components/evidence";
import Link from "@/components/link";
import { PhotoHero } from "@/components/photo-hero";
import { SaveScholarship, ScholarshipDocuments } from "@/components/save-scholarship";
import { RemindMe } from "@/components/remind-me";
import { calendarEntry } from "@/lib/calendar";
import { scholarshipDeadlines } from "@/lib/deadlines";
import { DeadlineText } from "@/components/scholarship-deadline";
import { Container, Notice } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import type { T } from "@/i18n/translate";
import { getUniversity, programmesInCountry } from "@/lib/catalog";
import { getCountry } from "@/lib/countries";
import { requirementTypeLabels } from "@/lib/eligibility";
import { getField } from "@/lib/fields";
import { formatDate } from "@/lib/format";
import { guidesFor } from "@/lib/guides";
import { awardAmount, awardText, conditionsOf, documentsOf, elsewhereOnly, getScholarship, scholarshipIsForSearch, scholarshipsWithPage, type Scholarship } from "@/lib/scholarships";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return scholarshipsWithPage.map((s) => ({ id: s.id }));
}

// Sent as one finished page, with no loading placeholder, so the text is in the HTML for search engines too.
export const instant = false;

const find = (id: string) => scholarshipsWithPage.find((s) => s.id === id);

/** As many of the page's topics as fit in a search result. */
function searchTitle(s: Scholarship, t: T) {
  const name = t(s.name);
  const options = s.basis === "automatic" ? [t("{name}: who gets it, how much", { name }), t("{name}: who gets it", { name })] : [t("{name}: conditions, amount, deadline", { name }), t("{name}: conditions", { name })];
  return options.find((x) => x.length <= 62) ?? name;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/scholarships/[id]">): Promise<Metadata> {
  const s = find((await params).id);
  const t = await getT();
  if (!s) return { title: t("Scholarships") };
  const locale = await getLocale();
  const amount = awardText(s, t, locale);
  const parts = [t(s.who!), ...(amount ? [`${t("You get")}: ${amount}.`] : []), t("Documents and official pages.")];
  // Whole sentences only, as many as a search result shows.
  const description = parts.reduce((text, part) => (text && text.length + part.length > 158 ? text : `${text} ${part}`.trim()), "");
  return pageMeta(t, locale, `/scholarships/${s.id}`, searchTitle(s, t), { description, index: scholarshipIsForSearch(s) });
}

function heroPhoto(s: Scholarship) {
  if (s.universityId) return s.universityId;
  // At one university we have no photo of: a famous building from the same country would look like its campus.
  if (elsewhereOnly.has(s.id)) return "graduates-smiling";
  const country = s.countries.length === 1 ? getCountry(s.countries[0]) : undefined;
  return country ? `country-${country.id}` : "graduates-smiling";
}

export default async function ScholarshipPage({ params }: PageProps<"/[lang]/scholarships/[id]">) {
  const s = getScholarship((await params).id);
  if (!s || !find(s.id)) notFound();
  const t = await getT();
  const locale = await getLocale();
  const conditions = conditionsOf(s);
  const documents = documentsOf(s);
  const awards = s.awards.filter((a) => a.status === "sourced");
  const dates = s.dates.filter((d) => d.date || d.last);
  const confirmed = new Map(scholarshipDeadlines([s.id]).map((d) => [d.id, d]));
  const guides = guidesFor(s);
  const university = s.universityId ? getUniversity(s.universityId) : undefined;
  const places = s.countries.map((name) => ({ name, country: getCountry(name), programmes: programmesInCountry(name).filter((p) => s.levels.includes(p.level)).length }));
  const similar = scholarshipsWithPage
    .filter((x) => x.id !== s.id && x.levels.some((l) => s.levels.includes(l)) && x.countries.some((c) => s.countries.includes(c)))
    .slice(0, 4);

  const award = awardText(s, t, locale);
  return (
    <>
      <PhotoHero photo={heroPhoto(s)}>
        <Link href="/scholarships" className="text-sm font-semibold text-muted hover:text-primary">← {t("All scholarships")}</Link>
        <p className="mt-6 text-lg text-muted">{t(s.provider)}</p>
        <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight md:text-[44px]">{t(s.name)}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-[1.6]">{t(s.who!)}</p>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <SaveScholarship id={s.id} />
          <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">{t("Official page")} ↗</a>
        </div>
      </PhotoHero>

      <Container className="grid grid-cols-1 gap-12 py-14 md:grid-cols-[minmax(0,1fr)_300px] md:py-20">
        <div className="min-w-0 space-y-14">
          <Section title={t("Short answer")}>
            <dl className="mt-5 grid gap-x-8 gap-y-5 rounded-[18px] border border-line bg-sand p-6 sm:grid-cols-2">
              <Fact label={t("You get")}>{award ?? t(s.covers!)}</Fact>
              <Fact label={t("Deadline")}><DeadlineText scholarship={s} /></Fact>
              <Fact label={t("Level")}>{s.levels.map((l) => (l === "bachelor" ? t("Bachelor") : t("Master"))).join(", ")}</Fact>
              <Fact label={t("Field")}>{s.fields === "any" ? t("Any field") : s.fields.map((f) => t(getField(f).label)).join(", ")}</Fact>
            </dl>
            {award !== null && award !== t(s.covers!) && <p className="mt-4 leading-[1.7]">{t(s.covers!)}</p>}
          </Section>

          <Section title={t("Who can apply")}>
            <ul className="mt-5 space-y-3">
              {conditions.map((r) => (
                <li key={r.id} className="rounded-[18px] border border-line p-5">
                  <h3 className="text-sm font-semibold text-plum">{r.type === "other" ? t("Condition") : t(requirementTypeLabels[r.type])}</h3>
                  <p className="mt-1 leading-[1.6]">{t(r.summary)}</p>
                  <div className="mt-3"><SourceLine evidence={r.evidence} /></div>
                </li>
              ))}
            </ul>
          </Section>

          {awards.length > 0 && (
            <Section title={t("How much you get")}>
              <ul className="mt-5 space-y-3">
                {awards.map((a) => {
                  const amount = awardAmount(a, t, locale);
                  return (
                    <li key={a.id} className="rounded-[18px] border border-line p-5">
                      {amount && <p className="text-sm font-semibold">{t(a.label)}</p>}
                      <p className="mt-1 font-serif text-xl font-bold">{amount ?? t(a.label)}</p>
                      <div className="mt-3"><SourceLine evidence={a.evidence} /></div>
                    </li>
                  );
                })}
              </ul>
            </Section>
          )}

          {s.basis === "automatic" && s.countries.includes("United Kingdom") && (
            <p><Link href="/scholarships/uk-eu-discounts" className="font-semibold text-primary underline underline-offset-2">{t("Compare all UK universities with lower fees for EU students")}</Link></p>
          )}

          <Section title={t("Deadlines")}>
            {dates.length === 0 ? (
              <p className="mt-4 leading-[1.7]">{s.basis === "automatic" ? t("There is no separate deadline. You apply for the course, and the discount comes with it.") : t("The official pages we read give no exact date for the next round. Check with whoever awards it before you plan around it.")}</p>
            ) : (
              <ul className="mt-5 space-y-3">
                {dates.map((d) => (
                  <li key={d.id} className="rounded-[18px] border border-line p-5">
                    <p className="text-sm font-semibold">{t(d.label)}</p>
                    <p className="mt-1 font-serif text-xl font-bold">{formatDate((d.date ?? d.last)!, locale)}</p>
                    {!d.date && <p className="mt-1 text-sm">{t("This was the last round. We check the official page at least once a month for the next date.")}</p>}
                    {d.note && <p className="mt-1 text-sm">{t(d.note)}</p>}
                    <div className="mt-3"><SourceLine evidence={d.evidence} kind="date" /></div>
                    {confirmed.has(d.id) && <div className="mt-3"><RemindMe small entry={calendarEntry(confirmed.get(d.id)!, t, locale)} /></div>}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {documents.length > 0 && (
            <Section title={t("Documents to prepare")}>
              <p className="mt-3 text-muted">{t("Tick what you have. It stays in your plan.")}</p>
              <ScholarshipDocuments id={s.id} documents={documents.map((d) => ({ id: d.id, summary: d.summary }))} />
              <div className="mt-4"><SourceLine evidence={documents[0].evidence} /></div>
            </Section>
          )}

          {guides.length > 0 && (
            <Section title={t("Guides that help")}>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {guides.map((g) => (
                  <li key={g.slug} className="rounded-[18px] border border-line p-5">
                    <Link href={`/guides/${g.slug}`} className="font-serif text-lg font-bold hover:text-primary">{g.content[locale].title}</Link>
                    <p className="mt-1 text-sm">{g.content[locale].summary}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Notice>{t("We don't award scholarships and can't promise one. Conditions change, so read the official page before you apply.")}</Notice>
        </div>

        <aside className="space-y-8 md:sticky md:top-24 md:self-start">
          <div>
            <h2 className="font-serif text-lg font-bold">{t("Where you can study with it")}</h2>
            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-[18px] border border-line text-sm">
              {university && <li className="px-4 py-3"><Link href={`/universities/${university.id}`} className="font-semibold hover:text-primary">{uniName(university.name, t)}</Link></li>}
              {elsewhereOnly.has(s.id) && <li className="px-4 py-3 font-semibold">{t(s.provider)}</li>}
              {!elsewhereOnly.has(s.id) && places.map(({ name, country, programmes }) => (
                <li key={name} className="flex justify-between gap-4 px-4 py-3">
                  {country ? <Link href={`/countries/${country.id}`} className="font-semibold hover:text-primary">{t(name)}</Link> : <span>{t(name)}</span>}
                  {country && programmes > 0 && <span className="text-muted">{t("{n} programmes", { n: programmes })}</span>}
                </li>
              ))}
            </ul>
          </div>
          {similar.length > 0 && (
            <div>
              <h2 className="font-serif text-lg font-bold">{t("Other options")}</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {similar.map((x) => <li key={x.id}><Link href={`/scholarships/${x.id}`} className="font-semibold text-primary hover:text-primary-hover">{t(x.name)}</Link></li>)}
              </ul>
            </div>
          )}
          {s.checkedAt && <p className="text-sm text-muted">{t("Official pages read on {date}", { date: formatDate(s.checkedAt, locale) })}</p>}
        </aside>
      </Container>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-serif text-2xl font-semibold md:text-[28px]">{title}</h2>
      {children}
    </section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-plum">{label}</dt>
      <dd className="mt-1 font-semibold leading-[1.45]">{children}</dd>
    </div>
  );
}
