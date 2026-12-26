import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { photoCredits } from "@/lib/photos";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/photo-credits", t("Photo credits"));
}

export default async function PhotoCreditsPage() {
  const t = await getT();
  return (
    <Container className="py-16 md:py-20">
      <h1 className="font-serif text-4xl font-semibold">{t("Photo credits")}</h1>
      <p className="mt-5 max-w-2xl leading-relaxed text-muted">
        {t("The photos come from Pexels, Pixabay and Wikimedia Commons. We cropped and resized them. The photographers and universities have no connection with GetThatDegree and don't endorse it.")} {t('Pictures marked "Made with AI" don\'t show real people or events.')}
      </p>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {Object.entries(photoCredits).toSorted(([, a], [, b]) => Number(!a.author) - Number(!b.author)).map(([id, c]) => (
          <li key={id} className="grid gap-1 py-3 text-sm md:grid-cols-[minmax(0,1fr)_minmax(0,320px)_140px] md:gap-6">
            {c.page ? <a href={c.page} target="_blank" rel="noreferrer" className="break-words font-semibold text-primary hover:underline">{c.title}</a> : <span className="break-words font-semibold">{c.title}</span>}
            <span className="break-words text-muted">{c.author || "Pexels"}</span>
            {c.licenceUrl ? <a href={c.licenceUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">{c.licence}</a> : <span>{t(c.licence)}</span>}
          </li>
        ))}
      </ul>
    </Container>
  );
}
