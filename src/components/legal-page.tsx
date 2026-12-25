import { Container, Notice } from "@/components/ui";
import { getT } from "@/i18n/server";

export async function LegalPage({ title, sections }: { title: string; sections: { heading: string; text: string }[] }) {
  const t = await getT();
  return (
    <Container className="py-16 md:py-20">
      <h1 className="font-serif text-4xl font-semibold">{t(title)}</h1>
      <div className="mt-6 max-w-2xl">
        <Notice>{t("Draft placeholder. This text has not been reviewed by a lawyer and is not in force.")}</Notice>
      </div>
      <div className="mt-10 max-w-2xl space-y-8">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-serif text-xl font-bold">{t(s.heading)}</h2>
            <p className="mt-2 leading-relaxed text-foreground/80">{t(s.text)}</p>
          </section>
        ))}
      </div>
    </Container>
  );
}
