import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import type { Metadata } from "next";
import { PhotoHero } from "@/components/photo-hero";
import { cityPhotos } from "@/lib/photos";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { FieldStatusTag, SourceLine } from "@/components/evidence";
import { ProgrammeOutcomes } from "@/components/outcome-figures";
import { ReportError } from "@/components/report-error";
import { ShortlistButton } from "@/components/shortlist-button";
import { Button, Container, VerificationBadge } from "@/components/ui";
import { feeText, money, tuitionText } from "@/lib/budget";
import { similarProgrammes } from "@/lib/finder";
import { getProgramme, getUniversity, localizeIntake, programmes } from "@/lib/catalog";
import { getCountry } from "@/lib/countries";
import { requirementTypeLabels } from "@/lib/eligibility";
import type { FeeRecord, ProgrammeRecord, RequirementRecord } from "@/lib/evidence";
import { getField } from "@/lib/fields";
import { formatDate, formatYears } from "@/lib/format";
import { teachingLanguage } from "@/lib/matching";
import { exchangeRates, toEur, tuitionFee } from "@/lib/records";
import type { Locale } from "@/i18n/config";
import type { T } from "@/i18n/translate";
import { getLocale, getT } from "@/i18n/server";
import { comparingGuide, guideForRequirement, guides, programmesClosing, type Guide } from "@/lib/guides";
import { scholarshipsFor } from "@/lib/scholarships";
import { pageMeta, programmeIsForSearch } from "@/lib/seo";
import { StartApplicationButton } from "./start-application-button";
import { ScoreLink } from "./score-link";
import { EligibilityCheck } from "./eligibility-check";
import { DeadlineAnswer, ProgrammeDates, RemindNextDeadline } from "./programme-dates";

export function generateStaticParams() {
  return programmes.map((p) => ({ id: p.id }));
}

// Sent as one finished page, with no loading placeholder, so the text is in the HTML for search engines too.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/programmes/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = await getT();
  const locale = await getLocale();
  const programme = getProgramme(id);
  if (!programme) return { title: t("Programme") };
  const names = { name: programmeName(programme, t), university: uniName(getUniversity(programme.universityId).name, t) };
  const plain = `${names.name}, ${names.university}`;
  const title = plain.length <= 55 ? t("{name}, {university}: requirements and fees", names) : plain;
  return pageMeta(t, locale, `/programmes/${id}`, title, {
    description: programme.record
      ? t("Entry requirements, fees and dates for {name} at {university}, each with its official source and the date we checked it.", names)
      : t("We haven't verified {name} at {university} yet. Find the official site and what to check there.", names),
    index: programmeIsForSearch(programme),
  });
}

const mandatoryLabels: Record<RequirementRecord["mandatory"], string> = {
  required: "Required",
  conditional: "Only in some cases",
  optional: "Optional",
};

const requirementOrder: RequirementRecord["type"][] = ["academic", "subject", "language", "admission_test", "selection", "interview", "portfolio", "other", "document"];

export default async function ProgrammePage({ params }: PageProps<"/[lang]/programmes/[id]">) {
  const { id } = await params;
  const programme = getProgramme(id);
  if (!programme) notFound();
  const t = await getT();
  const locale = await getLocale();
  const university = getUniversity(programme.universityId);
  const country = getCountry(university.country);
  const record = programme.record;

  const similar = similarProgrammes(programmes, programme);
  const funding = scholarshipsFor(university.id, university.country, programme.level, programme.fieldId).slice(0, 4);
  const facts = [
    [t("Level"), programme.level === "bachelor" ? t("Bachelor") : t("Master")],
    ...(record?.award ? [[t("Degree"), record.award && t(record.award)]] : []),
    [t("Language"), teachingLanguage(programme, t)],
    [t("Duration"), record && record.durationYears === null ? t("Not verified yet") : t("{n} years", { n: formatYears(programme.durationYears, locale) })],
    ...(record?.studyMode ? [[t("Study mode"), record.studyMode === "full_time" ? t("Full-time") : t("Part-time")]] : []),
    [t("Intake"), localizeIntake(programme.intake, t)],
    [t("Apply via"), t(record?.applicationPortal?.name ?? programme.applicationRoute)],
  ];

  return (
    <>
      <PhotoHero photo={university.id} alt={t("Photo of {name}", { name: cityPhotos.has(university.id) ? t(university.city) : uniName(university.name, t) })}>
          <Link href="/universities" className="text-sm font-semibold text-muted hover:text-primary">
            ← {t("All programmes")}
          </Link>
          <p className="mt-6 text-lg text-muted">
            {t(university.city)},{" "}
            {country ? (
              <Link href={`/countries/${country.id}`} className="underline underline-offset-4 hover:text-primary">
                {t(university.country)}
              </Link>
            ) : (
              t(university.country)
            )}{" "}
            · {t(getField(programme.fieldId).label)}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight md:text-5xl">{programmeName(programme, t)}</h1>
          <p className="mt-4 text-lg text-muted">
            <Link href={`/universities/${university.id}`} className="underline underline-offset-4 hover:text-primary">{uniName(university.name, t)}</Link>
          </p>
      </PhotoHero>

      <Container className="grid grid-cols-1 gap-12 py-14 md:grid-cols-[minmax(0,1fr)_280px] md:py-20">
        <div className="min-w-0 space-y-14">
          {record ? (
            <Sourced record={record} programmeId={programme.id} tuition={tuitionText(programme, t, locale)} status={programme.status} t={t} locale={locale} />
          ) : (
            <NotVerified url={programme.sourceUrl} university={uniName(university.name, t)} t={t} />
          )}
          {funding.length > 0 && (
            <Section title={t("Scholarships to look into")}>
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {funding.map((s) => (
                  <li key={s.id} className="py-4">
                    <Link href={`/scholarships/${s.id}`} className="font-semibold hover:text-primary">{t(s.name)}</Link>
                    <p className="mt-1 text-sm">{t(s.who!)}</p>
                  </li>
                ))}
              </ul>
              {university.country === "United Kingdom" && (
                <p className="mt-4 text-sm"><Link href="/scholarships/uk-eu-discounts" className="font-semibold text-primary underline underline-offset-2">{t("UK universities with lower fees for EU students")}</Link></p>
              )}
              <p className="mt-4 text-sm"><Link href="/scholarships" className="font-semibold text-primary underline underline-offset-2">{t("All scholarships")}</Link></p>
            </Section>
          )}
          <ProgrammeOutcomes programmeId={programme.id} />
          {similar.length > 0 && (
            <Section title={t("Similar programmes")}>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {similar.map((p) => {
                  const u = getUniversity(p.universityId);
                  return (
                    <li key={p.id} className="rounded-[18px] border border-line p-5">
                      <p className="text-sm font-semibold text-plum">{t(u.country)}</p>
                      <h3 className="mt-1 font-serif text-lg font-bold leading-snug">
                        <Link href={`/programmes/${p.id}`} className="hover:text-primary">{programmeName(p, t)}</Link>
                      </h3>
                      <p className="mt-1 text-sm text-muted">{uniName(u.name, t)}</p>
                      <p className="mt-3 text-sm">{t("Tuition")}: {tuitionText(p, t, locale)}</p>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-5">
                <Link href={`/compare?ids=${[programme.id, ...similar.slice(0, 3).map((p) => p.id)].join(",")}`} className="font-semibold text-primary underline underline-offset-2">{t("Compare them side by side")}</Link>
              </p>
            </Section>
          )}
          <ReportError programmeId={programme.id} />
        </div>

        <aside className="space-y-6 md:sticky md:top-24 md:self-start">
          <div>
            <h2 className="font-serif text-lg font-bold">{t("Basic details")}</h2>
            {!record && <p className="mt-1 text-xs text-muted">{t("From our own list. We haven't checked these with the university yet.")}</p>}
            <dl className="mt-3 divide-y divide-line overflow-hidden rounded-[18px] border border-line text-sm">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd className="min-w-0 break-words text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col gap-3">
            <StartApplicationButton programmeId={programme.id} />
            <ShortlistButton programmeId={programme.id} />
          </div>
        </aside>
      </Container>
    </>
  );
}

function NotVerified({ url, university, t }: { url: string; university: string; t: T }) {
  return (
    <>
      <section className="rounded-[18px] border border-line bg-sand p-6 md:p-8">
        <VerificationBadge status="unverified" />
        <h2 className="mt-4 font-serif text-2xl font-bold">{t("We haven't verified this programme yet")}</h2>
        <p className="mt-3 leading-[1.6]">
          {t("We haven't read the official pages for its requirements, fees and dates, so we don't show any. The university's own site has them.")}
        </p>
        <a href={url} target="_blank" rel="noreferrer" className="mt-5 inline-flex min-h-[45px] items-center rounded-full bg-primary px-6 py-2 font-semibold text-white hover:bg-primary-hover">
          {t("Go to the official site of {university}", { university })}
        </a>
      </section>
      <Section id="unclear" title={t("What to look for there")}>
        <Bullets
          items={[
            t("Is the programme open for the year you want to start?"),
            t("What do they ask from someone with a Bulgarian diploma: grades, subjects, Matura exams?"),
            t("Which language certificates do they accept, and what score?"),
            t("What is the fee for EU citizens, and for which year?"),
            t("When is the deadline for your intake, and in which time zone?"),
          ]}
        />
      </Section>
      <Section title={t("Your next steps")}>
        <Steps
          items={[
            t("Find the admissions page on the official site and save the link."),
            t("Write down the deadline and requirements with the date you saw them."),
            t("If something is unclear, email the admissions office."),
            <Link key="other" href="/universities?view=programmes&sourced=1" className="font-semibold text-primary underline underline-offset-2">
              {t("Or look at programmes we already have official information for")}
            </Link>,
          ]}
        />
      </Section>
    </>
  );
}

type SourcedProps = {
  record: ProgrammeRecord;
  programmeId: string;
  tuition: string;
  status: "verified" | "needs-review" | "unverified";
  t: T;
  locale: Locale;
};

function Sourced({ record, programmeId, tuition, status, t, locale }: SourcedProps) {
  const closingGuide = guides.find((g) => programmesClosing(g, [getProgramme(programmeId)!]).length > 0);
  const comparing = comparingGuide(getProgramme(programmeId)!);
  const requirements = [...record.requirements].sort((a, b) => requirementOrder.indexOf(a.type) - requirementOrder.indexOf(b.type));
  const documents = requirements.filter((r) => r.type === "document");
  // A free bachelor's can start with a paid year.
  const foundation = record.fees.find((f) => f.id === "foundation" && f.amount && f.appliesToBulgarian);
  const required = requirements.filter((r) => r.mandatory === "required" && r.type !== "document");
  const unclear = [
    ...(record.activeForIntake === null ? [t("We couldn't confirm that the programme takes new students ({intake}).", { intake: localizeIntake(record.intake, t) })] : []),
    ...(record.teachingLanguages.length === 0 ? [t("We couldn't confirm the teaching language.")] : []),
    ...record.unresolvedQuestions.map((q) => t(q)),
    ...requirements.filter((r) => r.status !== "sourced").map((r) => (r.status === "conflicting" ? t("Official pages disagree about this: {what}", { what: t(r.summary) }) : t("We could not verify this: {what}", { what: t(r.summary) }))),
    ...(tuitionFee(record) ? [] : [t("We could not verify the tuition fee for Bulgarian citizens.")]),
    ...(record.dates.some((d) => d.type === "application_close" && d.date && d.status === "confirmed") ? [] : [t("We could not verify the application deadline for this intake.")]),
    ...record.dates.filter((d) => !d.date && d.type !== "application_close").map((d) => t("We could not verify this date: {what}", { what: t(d.label) })),
  ];

  return (
    <>
      <Section title={t("Short answer")}>
        <div className="mt-5 rounded-[18px] border border-line bg-sand p-6">
          {record.activeForIntake === false && (
            <p className="mb-4 font-semibold">{t("The university isn't taking new students on this programme for {intake}.", { intake: localizeIntake(record.intake, t) })}</p>
          )}
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <Fact label={t("Tuition")}>
              {tuition}
              {foundation && <span className="mt-1 block text-sm">{t(foundation.label)}: {feeText(foundation, t, locale)}</span>}
            </Fact>
            <Fact label={t("Deadline")}><DeadlineAnswer programmeId={programmeId} /></Fact>
            <Fact label={t("What they ask for")}>
              {required.length ? [...new Set(required.map((r) => t(requirementTypeLabels[r.type])))].join(", ") : t("No required items found yet")}
            </Fact>
            <Fact label={t("Still unclear")}>
              {unclear.length === 0 ? t("Nothing we noted") : (
                <a href="#unclear" className="text-primary underline underline-offset-2">{unclear.length === 1 ? t("1 point") : t("{n} points", { n: unclear.length })}</a>
              )}
            </Fact>
          </dl>
          <RemindNextDeadline programmeId={programmeId} />
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm">
            <VerificationBadge status={status} />
            <span className="text-muted">{t("Official pages read on {date}", { date: formatDate(record.checkedAt, locale) })}</span>
          </div>
          <p className="mt-3 text-sm">{t("Every value links to the official page it comes from. We open these pages again at least once a month. Check the source before you rely on it.")}</p>
        </div>
      </Section>

      <ScoreLink programmeId={programmeId} />

      <Section title={t("What the university says")}>
        {requirements.length === 0 ? (
          <p className="mt-4 text-muted">{t("We haven't found published requirements for this programme yet.")}</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {requirements.filter((r) => r.type !== "document").map((r) => (
              <li key={r.id} className="rounded-[18px] border border-line p-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h3 className="font-serif text-lg font-bold">{t(requirementTypeLabels[r.type])}</h3>
                  <span className="rounded-[6px] border border-control px-2 py-0.5 text-xs font-semibold">{t(mandatoryLabels[r.mandatory])}</span>
                  <FieldStatusTag status={r.status} />
                </div>
                <p className="mt-2 leading-[1.6]">{t(r.summary)}</p>
                {r.condition && <p className="mt-1 text-sm">{t("When it applies: {condition}", { condition: t(r.condition) })}</p>}
                <p className="mt-1 text-sm text-muted">{t("For: {who}", { who: t(r.applicantCategory) })}</p>
                <div className="mt-3"><SourceLine evidence={r.evidence} /></div>
                <GuideLink requirement={r} closing={r.type === "selection" ? closingGuide : undefined} t={t} locale={locale} />
              </li>
            ))}
          </ul>
        )}

        {documents.length > 0 && (
          <>
            <h3 className="mt-10 font-serif text-xl font-bold">{t("Documents")}</h3>
            <ul className="mt-5 divide-y divide-line overflow-hidden rounded-[18px] border border-line">
              {documents.map((r) => (
                <li key={r.id} className="p-5">
                  <p className="leading-[1.6]">{t(r.summary)}</p>
                  {r.condition && <p className="mt-1 text-sm">{t("When it applies: {condition}", { condition: t(r.condition) })}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-[6px] border border-control px-2 py-0.5 text-xs font-semibold">{t(mandatoryLabels[r.mandatory])}</span>
                    <FieldStatusTag status={r.status} />
                    <span className="text-xs text-muted">{t("For: {who}", { who: t(r.applicantCategory) })}</span>
                  </div>
                  <div className="mt-2"><SourceLine evidence={r.evidence} /></div>
                  <GuideLink requirement={r} t={t} locale={locale} />
                </li>
              ))}
            </ul>
          </>
        )}

        <h3 className="mt-10 font-serif text-xl font-bold">{t("Fees")}</h3>
        {record.fees.length === 0 ? (
          <p className="mt-3 text-muted">{t("We haven't found an official fee yet.")}</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {record.fees.map((f) => <FeeCard key={f.id} fee={f} intakeYear={record.academicYear} t={t} locale={locale} />)}
          </ul>
        )}

        <h3 className="mt-10 font-serif text-xl font-bold">{t("Dates")}</h3>
        {record.dates.length === 0 ? (
          <p className="mt-3 text-muted">{t("We haven't found official dates for this intake yet.")}</p>
        ) : (
          <ProgrammeDates programmeId={programmeId} dates={record.dates} />
        )}
      </Section>

      <Section id="compare" title={t("How it compares with you")}>
        <div className="mt-5"><EligibilityCheck programmeId={programmeId} /></div>
      </Section>

      <Section id="unclear" title={t("What is still unclear")}>
        {unclear.length === 0 ? (
          <p className="mt-4">{t("We noted no open questions. Still confirm the important points with the university.")}</p>
        ) : (
          <Bullets items={unclear} />
        )}
      </Section>

      <Section title={t("Your next steps")}>
        <Steps
          items={[
            <span key="read">
              {t("Read the official admissions page before you rely on anything here.")}{" "}
              <External href={record.admissionsUrl}>{t("Admissions page")}</External>
              {" · "}
              <External href={record.programmeUrl}>{t("Programme page")}</External>
            </span>,
            ...(unclear.length ? [t("Email the admissions office about the points that are still unclear.")] : []),
            <span key="profile">
              {t("Keep your grades and certificates up to date, so the comparison is useful.")}{" "}
              <Link href="/profile" className="font-semibold text-primary underline underline-offset-2">{t("Update profile")}</Link>
            </span>,
            ...(record.applicationPortal
              ? [
                  <span key="portal">
                    {t("When you're ready, apply through the official portal.")} <External href={record.applicationPortal.url}>{t(record.applicationPortal.name)}</External>
                  </span>,
                ]
              : []),
            ...(record.scholarshipsUrl
              ? [
                  <span key="money">
                    {t("Need funding? See what the university offers. No scholarship is certain.")} <External href={record.scholarshipsUrl}>{t("Scholarships page")}</External>
                  </span>,
                ]
              : []),
          ]}
        />
        <div className="mt-6"><Button href="/compare" variant="outline">{t("Compare with other programmes")}</Button></div>
        {comparing && <p className="mt-5">{t("Guide")}: <Link href={`/guides/${comparing.slug}`} className="font-semibold text-primary underline underline-offset-2">{comparing.content[locale].title}</Link></p>}
      </Section>
    </>
  );
}

function GuideLink({ requirement, closing, t, locale }: { requirement: RequirementRecord; closing?: Guide; t: T; locale: Locale }) {
  const guide = closing ?? guideForRequirement(requirement);
  if (!guide) return null;
  return (
    <p className="mt-3 text-sm">
      {guide.content[locale].example ? t("Guide with an example") : t("Guide")}:{" "}
      <Link href={`/guides/${guide.slug}`} className="font-semibold text-primary underline underline-offset-2">{guide.content[locale].title}</Link>
    </p>
  );
}

function FeeCard({ fee: f, intakeYear, t, locale }: { fee: FeeRecord; intakeYear: string; t: T; locale: string }) {
  const eur = f.amount && f.currency && f.currency !== "EUR" ? toEur(f.amount, f.currency) : null;
  return (
    <li className="rounded-[18px] border border-line p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h4 className="text-sm font-semibold">{t(f.label)}</h4>
        <FieldStatusTag status={f.status} />
      </div>
      <p className="mt-1 font-serif text-xl font-bold">{feeText(f, t, locale)}</p>
      {eur !== null && (
        <p className="mt-1 text-sm text-foreground/80">
          {t("About {amount}, at the rate of {date}.", { amount: money(eur, "EUR", locale), date: formatDate(exchangeRates.date, locale) })}{" "}
          <External href={exchangeRates.url}>{t("European Central Bank rate")}</External>
        </p>
      )}
      <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="text-muted">{t("Fee category")}</dt>
        <dd>{t(f.feeCategory)}</dd>
        <dt className="text-muted">{t("Academic year")}</dt>
        <dd>{f.academicYear ?? t("Year not stated by the source")}</dd>
        <dt className="text-muted">{t("For Bulgarian citizens")}</dt>
        <dd>{f.appliesToBulgarian === null ? t("Not clear from the source") : f.appliesToBulgarian ? t("Yes") : t("No")}</dd>
      </dl>
      {f.isMaximum && <p className="mt-2 text-sm font-semibold">{t("This is the highest fee. What you pay depends on family income and may be less.")}</p>}
      {f.amount !== null && f.academicYear && f.academicYear !== intakeYear && (
        <p className="mt-2 text-sm font-semibold">{t("This fee is for {year}. The fee for {intake} may be different.", { year: f.academicYear, intake: intakeYear })}</p>
      )}
      {f.note && <p className="mt-2 text-sm text-foreground/80">{t(f.note)}</p>}
      <div className="mt-3"><SourceLine evidence={f.evidence} /></div>
    </li>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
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

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-3">
      {items.map((x) => (
        <li key={x} className="flex gap-3 leading-relaxed">
          <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          <span className="min-w-0">{x}</span>
        </li>
      ))}
    </ul>
  );
}

function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="mt-5 space-y-4">
      {items.map((x, i) => (
        <li key={i} className="flex gap-4 leading-relaxed">
          <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">{i + 1}</span>
          <span className="min-w-0 pt-0.5">{x}</span>
        </li>
      ))}
    </ol>
  );
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2 hover:text-primary-hover">
      {children}
    </a>
  );
}
