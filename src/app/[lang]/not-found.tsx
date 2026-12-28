import { Photo } from "@/components/photo";
import { Button, Container } from "@/components/ui";
import { getT } from "@/i18n/server";

export default async function NotFound() {
  const t = await getT();
  return (
    <Container className="grid gap-10 py-10 md:grid-cols-2 md:gap-14 md:py-16">
      <div className="self-center">
        <h1 className="font-serif text-[34px] font-semibold leading-[1.15] md:text-[50px]">{t("Page not found")}</h1>
        <p className="mt-4 text-lg text-muted">{t("This page doesn't exist or has moved.")}</p>
        <div className="mt-8">
          <Button href="/">{t("Back home")}</Button>
        </div>
      </div>
      <Photo id="empty-hall" eager sizes="(min-width: 768px) 560px, 100vw" className="h-[240px] rounded-[26px] md:h-[420px]" />
    </Container>
  );
}
