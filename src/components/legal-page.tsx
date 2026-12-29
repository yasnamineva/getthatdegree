import type { ReactNode } from "react";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { formatDate } from "@/lib/format";
import { legalUpdated, operator } from "@/lib/operator";

export type LegalSection = { heading: string; text?: string; points?: string[]; links?: { label: string; href: string }[]; extra?: ReactNode };

export async function LegalPage({ title, lead, sections }: { title: string; lead: string; sections: LegalSection[] }) {
  const t = await getT();
  const locale = await getLocale();
  const contact = [
    [t("Name"), operator.name && t(operator.name)],
    [t("Company number"), operator.companyNumber],
    [t("Address"), operator.address && t(operator.address)],
    [t("Phone"), operator.phone],
  ].filter(([, value]) => value);
  return (
    <Container className="py-16 md:py-20">
      <h1 className="font-serif text-4xl font-semibold">{t(title)}</h1>
      <p className="mt-3 text-sm text-muted">{t("Last changed on {date}", { date: formatDate(legalUpdated, locale) })}</p>
      <p className="mt-6 max-w-2xl text-[18px] leading-relaxed">{t(lead)}</p>
      <div className="mt-10 max-w-2xl space-y-9">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-serif text-xl font-bold">{t(s.heading)}</h2>
            {s.text && <p className="mt-2 leading-relaxed text-foreground/80">{t(s.text)}</p>}
            {s.points && (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-foreground/80 marker:text-primary">
                {s.points.map((p) => <li key={p}>{t(p)}</li>)}
              </ul>
            )}
            {s.extra}
            {s.links && (
              <ul className="mt-3 space-y-1.5">
                {s.links.map((l) => (
                  <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">{t(l.label)} ↗</a></li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <section>
          <h2 className="font-serif text-xl font-bold">{t("Who runs GetThatDegree")}</h2>
          {!operator.companyNumber && <p className="mt-2 leading-relaxed text-foreground/80">{t("GetThatDegree is a private project. There is no company behind it yet. When there is one, we'll add its name, number and address here.")}</p>}
          {contact.length > 0 && (
            <dl className="mt-3 space-y-1">
              {contact.map(([label, value]) => <div key={label} className="flex gap-2"><dt className="text-muted">{label}:</dt><dd>{value}</dd></div>)}
            </dl>
          )}
          <p className="mt-3">{t("Write to us at")} <a href={`mailto:${operator.email}`} className="font-semibold text-primary underline underline-offset-2">{operator.email}</a></p>
        </section>
      </div>
    </Container>
  );
}
