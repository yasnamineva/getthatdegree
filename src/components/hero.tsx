import type { ReactNode } from "react";
import { PhotoHero } from "@/components/photo-hero";
import { Container } from "@/components/ui";
import { WordSpans } from "@/components/words";

/** Top of a content page: a larger title, next to the same rounded photograph as everywhere else. */
export function PageHero({ title, lead, photo }: { title: string; lead: string; photo: string }) {
  return (
    <PhotoHero photo={photo} tall>
      <h1 className="intro-words font-serif text-[36px] font-semibold leading-[1.12] md:text-[54px]"><WordSpans text={title} /></h1>
      <p className="mt-4 max-w-2xl text-lg leading-[1.55] text-muted md:text-xl">{lead}</p>
    </PhotoHero>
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
