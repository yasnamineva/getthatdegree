"use client";

import { Container } from "@/components/ui";
import { useT } from "@/i18n/client";

export function PageSkeleton() {
  const t = useT();
  return (
    <div aria-busy="true" aria-label={t("Loading")}>
      <section className="bg-primary">
        <Container className="py-16 md:py-24">
          <div className="h-4 w-32 animate-pulse bg-white/20" />
          <div className="mt-6 h-10 w-2/3 animate-pulse bg-white/20" />
        </Container>
      </section>
      <Container className="space-y-4 py-14">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-5 animate-pulse bg-line" style={{ width: `${90 - i * 15}%` }} />
        ))}
      </Container>
    </div>
  );
}
