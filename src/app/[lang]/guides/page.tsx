import type { Metadata } from "next";
import { PageHero } from "@/components/hero";
import Link from "@/components/link";
import { Photo } from "@/components/photo";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { guides } from "@/lib/guides";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/guides", t("Application guides: letter, CV, portfolio"));
}

export default async function GuidesPage() {
  const t = await getT();
  const locale = await getLocale();
  return (
    <>
      <PageHero photo="study-group" title={t("Application guides")} lead={t("How to write and prepare what universities ask for. Each guide has an example, an exercise and programmes that need it.")} />
      <div className="bg-sand">
        <Container className="py-16 md:py-20">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-line bg-white transition-shadow hover:shadow-soft">
                  <Photo id={g.photo} className="aspect-[16/9]" />
                  <div className="p-5">
                    <h2 className="font-serif text-lg font-bold leading-[1.3] group-hover:text-primary">{g.content[locale].title}</h2>
                    <p className="mt-2 leading-[1.5]">{g.content[locale].summary}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </>
  );
}
