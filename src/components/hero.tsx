import type { ReactNode } from "react";
import { PhotoHero } from "@/components/photo-hero";
import { Photo } from "@/components/photo";
import { Container } from "@/components/ui";
import { WordSpans } from "@/components/words";
import { getT } from "@/i18n/server";
import { photoCredits } from "@/lib/photos";

/** Top of a content page: a wide photograph, with the title on a white panel that rises over its lower edge. */
export async function PageHero({ title, lead, photo }: { title: string; lead: string; photo: string }) {
  const t = await getT();
  const credit = photoCredits[photo];
  return (
    <section className="hero">
      <div className="relative print:hidden">
        <Photo id={photo} eager sizes="100vw" className="parallax intro-banner h-[250px] md:h-[440px]" />
        {credit?.author && (
          <a href={credit.page} target="_blank" rel="noreferrer" className="absolute right-3 top-3 rounded-full bg-black/55 px-3 py-1 text-xs text-white hover:bg-black/75">{t("Photo: {author}, {licence}", { author: credit.author, licence: credit.licence })}</a>
        )}
      </div>
      <Container className="relative pb-8">
        <div className="intro-rise -mt-12 max-w-[900px] border-t-4 border-primary bg-white pr-6 pt-7 md:-mt-28 md:-ml-10 md:pl-10 md:pr-14 md:pt-10">
          <h1 className="intro-words font-serif text-[36px] font-semibold leading-[1.12] md:text-[58px]"><WordSpans text={title} /></h1>
          <p className="mt-4 max-w-2xl text-lg leading-[1.55] text-muted md:text-xl">{lead}</p>
        </div>
      </Container>
    </section>
  );
}

/** Left-aligned hero for interactive tools. The label is only for facts the title leaves out. */
export function AppHero({
  eyebrow,
  title,
  lead,
  photo,
  inset,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  photo?: string;
  inset?: string;
  children?: ReactNode;
}) {
  const content = (
    <>
      {eyebrow && <p className="text-[15px] font-semibold text-primary">{eyebrow}</p>}
      <h1 className={`${eyebrow ? "mt-2" : ""} max-w-3xl font-serif text-[34px] font-semibold leading-[1.15] md:text-[50px]`}>{title}</h1>
      {lead && <p className="mt-4 max-w-2xl text-lg leading-[1.55] text-muted">{lead}</p>}
      {children}
    </>
  );
  if (photo) return <PhotoHero photo={photo} inset={inset}>{content}</PhotoHero>;
  return (
    <section className="hero">
      <Container className="pb-10 pt-9 md:pb-14 md:pt-14">{content}</Container>
    </section>
  );
}
