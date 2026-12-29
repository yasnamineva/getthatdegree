import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { Container, VerificationBadge } from "@/components/ui";
import { getProgramme, getUniversity, programmes } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { routeFor } from "@/lib/routes";
import { Workspace } from "./workspace";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return programmes.map((p) => ({ programmeId: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/applications/[programmeId]">): Promise<Metadata> {
  const { programmeId } = await params;
  const programme = getProgramme(programmeId);
  const t = await getT();
  return pageMeta(t, await getLocale(), `/applications/${programmeId}`, programme ? t("Application: {programme}", { programme: programmeName(programme, t) }) : t("Application"));
}

export default async function ApplicationPage({ params }: PageProps<"/[lang]/applications/[programmeId]">) {
  const { programmeId } = await params;
  const programme = getProgramme(programmeId);
  if (!programme) notFound();
  const university = getUniversity(programme.universityId);
  const route = routeFor(programme, university.country);
  const t = await getT();
  const locale = await getLocale();

  return (
    <>
      <section className="hero text-foreground">
        <Container className="py-16 md:py-20">
          <Link href="/dashboard" className="text-sm font-semibold text-muted hover:text-primary">
            ← {t("Dashboard")}
          </Link>
          <p className="mt-6 text-lg text-muted">
            {t("Application workspace")} · {t(route.name)}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight md:text-5xl">{programmeName(programme, t)}</h1>
          <p className="mt-4 text-lg text-muted">
            {uniName(university.name, t)} ·{" "}
            <Link href={`/programmes/${programme.id}`} className="underline underline-offset-4 hover:text-primary">
              {t("Programme details")}
            </Link>
          </p>
        </Container>
      </section>

      <div className="!bg-sand">
        <Container className="grid gap-10 py-12 md:grid-cols-[1fr_300px] md:py-16">
          <Workspace programmeId={programme.id} />

          <aside className="space-y-6 md:sticky md:top-28 md:self-start">
            <section className="rounded-[18px] border border-line bg-background p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-serif text-xl font-bold">{t("How to apply: {route}", { route: t(route.name).split(" (")[0] })}</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-foreground/85">{t(route.description)}</p>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="font-semibold">{t("How choices work")}</dt>
                  <dd className="mt-0.5 text-foreground/80">{t(route.choices)}</dd>
                </div>
                <div>
                  <dt className="font-semibold">{t("Fees")}</dt>
                  <dd className="mt-0.5 text-foreground/80">{t(route.fees)}</dd>
                </div>
              </dl>
              <a
                href={route.url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block text-sm font-semibold text-primary hover:text-primary-hover"
              >
                {t("Official site")} ↗
              </a>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4 text-xs text-muted">
                <VerificationBadge status={route.status} />
                <span>{t("Route checked {date}", { date: formatDate(route.lastVerified, locale) })}</span>
              </div>
            </section>
            <p className="text-xs leading-relaxed text-muted">
              {t("Suggested dates are counted back from a confirmed deadline as a safety buffer. Without a confirmed deadline we show none. Always check the")}{" "}
              <a href={programme.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                {t("official programme page")}
              </a>
              .
            </p>
          </aside>
        </Container>
      </div>
    </>
  );
}
