import type { ReactNode } from "react";
import { Badge } from "@/components/badge";
import { PhotoHero } from "@/components/photo-hero";
import { Container } from "@/components/ui";

/** Hero for content pages: title beside a photograph. */
export function PageHero({ title, lead, photo }: { title: string; lead: string; photo: string }) {
  return (
    <PhotoHero photo={photo}>
      <h1 className="max-w-3xl font-serif text-[36px] font-semibold leading-[1.2] md:text-[54px]">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-[1.55] text-muted md:text-xl">{lead}</p>
    </PhotoHero>
  );
}

/** Left-aligned hero for interactive tools. Personal pages leave out the photo. */
export function AppHero({
  eyebrow,
  title,
  lead,
  photo,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  photo?: string;
  children?: ReactNode;
}) {
  const content = (
    <>
      {eyebrow && <Badge>{eyebrow}</Badge>}
      <h1 className={`${eyebrow ? "mt-5" : ""} max-w-3xl font-serif text-[34px] font-semibold leading-[1.15] md:text-[50px]`}>{title}</h1>
      {lead && <p className="mt-4 max-w-2xl text-lg leading-[1.55] text-muted">{lead}</p>}
      {children}
    </>
  );
  if (photo) return <PhotoHero photo={photo}>{content}</PhotoHero>;
  return (
    <section className="hero">
      <Container className="pb-10 pt-9 md:pb-14 md:pt-14">{content}</Container>
    </section>
  );
}
