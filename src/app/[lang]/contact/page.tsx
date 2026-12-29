import type { Metadata } from "next";
import Link from "@/components/link";
import { ContactForm } from "@/components/contact-form";
import { PageHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { operator } from "@/lib/operator";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/contact", t("Contact GetThatDegree"));
}

const useful = [
  "Which programme, university or scholarship you mean. A link is best.",
  "Your school year and when you want to start.",
  "What you've already checked and what isn't clear.",
];

const quick = [
  { q: "Is my score enough?", a: "Work it out from your Matura and diploma grades.", href: "/score", link: "Admission score" },
  { q: "Which programmes fit me?", a: "Answer a few questions and see the reasons.", href: "/wizard", link: "University Wizard" },
  { q: "Can I get a scholarship?", a: "See who can apply, how much and by when.", href: "/scholarships", link: "Scholarships" },
];

export default async function ContactPage() {
  const t = await getT();
  return (
    <>
      <PageHero photo="study-group" title={t("Write to us")} lead={t("Ask about applying, tell us about a mistake or suggest working together. It's free and you don't need an account.")} />
      <Container className="grid gap-12 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:py-20">
        <div className="space-y-9">
          <section>
            <h2 className="font-serif text-2xl font-semibold">{t("Email")}</h2>
            <p className="mt-3 text-xl"><a href={`mailto:${operator.email}`} className="break-words font-semibold text-primary underline underline-offset-4">{operator.email}</a></p>
            <p className="mt-3 leading-[1.6]">{t("We aim to answer within 2 working days, in Bulgarian or English.")}</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl font-semibold">{t("For a useful answer, tell us")}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-[1.6] marker:text-primary">{useful.map((x) => <li key={x}>{t(x)}</li>)}</ul>
          </section>
          <section>
            <h2 className="font-serif text-2xl font-semibold">{t("What we can't do")}</h2>
            <p className="mt-3 leading-[1.6]">{t("We can't say whether you'll get in, apply for you or give visa or legal advice. For a decision on your application, ask the university.")}</p>
          </section>
        </div>
        <section aria-labelledby="write">
          <h2 id="write" className="mb-5 font-serif text-2xl font-semibold">{t("Your question")}</h2>
          <ContactForm />
          <p className="mt-4 text-sm text-muted">
            <Link href="/privacy" className="underline underline-offset-2 hover:text-primary">{t("How we use your message")}</Link>
          </p>
        </section>
      </Container>
      <section className="bg-sand">
        <Container className="py-14 md:py-20">
          <h2 className="font-serif text-2xl font-semibold">{t("Maybe you don't need to wait")}</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {quick.map((x) => (
              <li key={x.q} className="rounded-[26px] bg-white p-6">
                <h3 className="font-serif text-lg font-bold">{t(x.q)}</h3>
                <p className="mt-2 leading-[1.6] text-muted">{t(x.a)}</p>
                <Link href={x.href} className="mt-4 inline-block font-semibold text-primary underline underline-offset-2">{t(x.link)}</Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
