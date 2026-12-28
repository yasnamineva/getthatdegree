import type { ReactNode } from "react";
import { Photo } from "@/components/photo";
import { Container } from "@/components/ui";
import { getT } from "@/i18n/server";
import { photoCredits } from "@/lib/photos";

/** Page top: text on the left, one large rounded photograph on the right. */
export async function PhotoHero({ photo, alt = "", children, tall = false }: { photo: string; alt?: string; children: ReactNode; tall?: boolean }) {
  const t = await getT();
  const credit = photoCredits[photo];
  return (
    <section className="hero">
      <Container className={`grid gap-8 pb-8 pt-6 md:pb-10 md:pt-9 ${tall ? "md:grid-cols-[minmax(0,1fr)_minmax(0,46%)]" : "md:grid-cols-[minmax(0,1fr)_minmax(0,40%)]"} md:gap-12`}>
        <div className="intro-rise self-center">{children}</div>
        <figure className="print:hidden">
          <Photo id={photo} alt={alt} eager sizes="(min-width: 1220px) 560px, (min-width: 768px) 46vw, 100vw" className={`intro-photo rounded-[26px] ${tall ? "h-[260px] md:h-[440px]" : "h-[220px] md:h-[340px]"}`} />
          {credit?.author && (
            <figcaption className="mt-2 text-right text-xs text-muted">
              <a href={credit.page} target="_blank" rel="noreferrer" className="hover:text-primary hover:underline">{t("Photo: {author}, {licence}", { author: credit.author, licence: credit.licence })}</a>
            </figcaption>
          )}
        </figure>
      </Container>
    </section>
  );
}
