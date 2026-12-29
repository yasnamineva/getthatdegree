import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { fieldPhotos } from "@/lib/field-photos";
import { PageHero } from "@/components/hero";
import { Button, Container, SectionHeading } from "@/components/ui";
import { getUniversity, programmes } from "@/lib/catalog";
import { fields, riasecLabels } from "@/lib/fields";
import { teachingLanguage } from "@/lib/matching";
import { guides } from "@/lib/guides";
import { tuitionText } from "@/lib/budget";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return fields.map((f) => ({ id: f.id }));
}

const findField = (id: string) => fields.find((f) => f.id === id);

// Sent as one finished page, with no loading placeholder, so the text is in the HTML for search engines too.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/discover/fields/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = await getT();
  const field = findField(id);
  return pageMeta(t, await getLocale(), `/discover/fields/${id}`, t(field?.label ?? "Field"), { description: field && t(field.description), index: Boolean(field) });
}

export default async function FieldPage({ params }: PageProps<"/[lang]/discover/fields/[id]">) {
  const { id } = await params;
  const field = findField(id);
  if (!field) notFound();
  const inField = programmes.filter((p) => p.fieldId === field.id);
  const t = await getT();
  const locale = await getLocale();
  const label = t(field.label);
  const guide = guides.find((g) => g.compares === field.id);

  return (
    <>
      <PageHero photo={fieldPhotos[field.id]} title={label} lead={t(field.description)} />
      <Container className="grid gap-10 py-16 md:grid-cols-3 md:py-20">
        <div className="rounded-[18px] border border-line p-6">
          <h2 className="font-serif text-xl font-bold">{t("Who it suits")}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {field.riasec.map((r) => (
              <li key={r}>
                <strong>{t(riasecLabels[r].name)}</strong>: {t(riasecLabels[r].short).toLowerCase()}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[18px] border border-line p-6">
          <h2 className="font-serif text-xl font-bold">{t("School subjects")}</h2>
          <p className="mt-3 text-sm">
            {field.subjects.length ? field.subjects.map((x) => t(x)).join(", ") : t("No specific subjects; motivation and experience matter most.")}
          </p>
          <p className="mt-3 text-xs text-muted">{t("ISCED-F code {code}", { code: field.isced })}</p>
        </div>
        <div className="rounded-[18px] border border-line p-6">
          <h2 className="font-serif text-xl font-bold">{t("Where it leads")}</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {field.careers.map((c) => (
              <li key={c}>{t(c)}</li>
            ))}
          </ul>
        </div>
      </Container>
      <section className="bg-sand">
        <Container className="py-16 md:py-20">
          <SectionHeading
            title={t("Programmes in {field}", { field: label })}
            lead={t("{n} in our catalogue so far.", { n: inField.length })}
          />
          {guide && <p className="mt-4 text-lg">{t("Guide")}: <Link href={`/guides/${guide.slug}`} className="font-semibold text-primary underline underline-offset-2">{guide.content[locale].title}</Link></p>}
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {inField.map((p) => {
              const u = getUniversity(p.universityId);
              return (
                <li key={p.id}>
                  <Link href={`/programmes/${p.id}`} className="block h-full rounded-[18px] border border-line bg-background p-5 hover:border-primary">
                    <span className="font-serif text-lg font-bold">{programmeName(p, t)}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {uniName(u.name, t)} · {t(u.country)} · {teachingLanguage(p, t)} · {t("Tuition")}: {tuitionText(p, t, locale)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-10">
            <Button href={`/wizard?fields=${field.id}`} variant="solid">
              {t("Match me with {field} programmes", { field: label })}
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
