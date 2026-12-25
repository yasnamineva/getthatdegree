import { Button, Container } from "@/components/ui";
import { getT } from "@/i18n/server";

export default async function NotFound() {
  const t = await getT();
  return (
    <Container className="py-24 text-center md:py-32">
      <p className="font-serif text-6xl font-bold text-primary/30">404</p>
      <h1 className="mt-4 font-serif text-3xl font-semibold">{t("Page not found")}</h1>
      <p className="mt-3 text-muted">{t("This page doesn't exist or has moved.")}</p>
      <div className="mt-8">
        <Button href="/">{t("Back home")}</Button>
      </div>
    </Container>
  );
}
