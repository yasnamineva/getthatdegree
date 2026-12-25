"use client";

import Link from "@/components/link";
import { Button, Container } from "@/components/ui";
import { getField, riasecLabels } from "@/lib/fields";
import { formatDate } from "@/lib/format";
import { useHydrated, useStudent } from "@/lib/student-store";
import type { Riasec } from "@/lib/types";
import { useLocale, useT } from "@/i18n/client";

const order: Riasec[] = ["R", "I", "A", "S", "E", "C"];

export function DiscoverResults() {
  const hydrated = useHydrated();
  const { assessment } = useStudent();
  const t = useT();
  const locale = useLocale();

  if (!hydrated) return <section className="hero h-[420px]" />;
  if (!assessment) {
    return (
      <Container className="mx-auto max-w-xl py-24 text-center">
        <h1 className="font-serif text-4xl font-semibold">{t("No results yet")}</h1>
        <p className="mt-4 text-muted">{t("Take the ten-minute assessment to see your interest profile.")}</p>
        <div className="mt-8">
          <Button href="/discover/assessment" variant="solid">
            {t("Start the assessment")}
          </Button>
        </div>
      </Container>
    );
  }

  const top = assessment.fields.slice(0, 5);
  const max = Math.max(...order.map((c) => assessment.scores[c]), 1);

  return (
    <>
      <section className="hero">
        <Container className="pb-10 pt-9 md:pb-14 md:pt-14">
          <p className="inline-block rounded-full bg-white px-3 py-1 text-sm font-semibold text-primary">{t("Your interest profile")}</p>
          <h1 className="mt-4 max-w-4xl font-serif text-[34px] font-semibold leading-[1.1] md:text-[50px]">
            {assessment.code.map((c) => t(riasecLabels[c].name)).join(", ")}
          </h1>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {assessment.code.map((c, i) => (
              <span key={c} className="inline-flex items-center gap-2 rounded-full bg-white/85 py-1 pl-1 pr-4 text-sm text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy font-serif text-base font-bold text-white">{c}</span>#{i + 1}{" "}
                {t(riasecLabels[c].name)}
              </span>
            ))}
            <span className="text-sm text-muted">{t("Taken {date}", { date: formatDate(assessment.completedAt, locale) })}</span>
          </div>
        </Container>
      </section>

      <section className="navy-band text-white">
        <Container className="grid gap-12 py-16 md:py-20 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-[28px] font-semibold">{t("Your six interest types")}</h2>
            <ul className="mt-8 space-y-5">
              {order.map((c, i) => {
                const top3 = assessment.code.includes(c);
                return (
                  <li key={c} className="grid grid-cols-[36px_1fr_48px] items-center gap-3">
                    <span className={`font-serif text-2xl font-bold ${top3 ? "text-cyan" : "text-white/50"}`}>{c}</span>
                    <span>
                      <span className={`block text-sm ${top3 ? "font-semibold" : "text-white/70"}`}>{t(riasecLabels[c].name)}</span>
                      <span className="mt-1.5 block h-2.5 rounded-full bg-white/10">
                        <span
                          className={`rise-in block h-full rounded-full ${top3 ? "bg-cyan" : "bg-white/35"}`}
                          style={{ width: `${Math.max(3, (assessment.scores[c] / max) * 100)}%`, "--i": i } as React.CSSProperties}
                        />
                      </span>
                    </span>
                    <span className="text-right text-sm text-white/70">{assessment.scores[c]}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-[28px] font-semibold">{t("What your top three mean")}</h2>
            <ol className="mt-8 space-y-3">
              {assessment.code.map((c, i) => (
                <li key={c} className="flex gap-4 rounded-[18px] border border-white/15 bg-white/[0.06] p-5">
                  <span className="font-serif text-[40px] font-bold leading-none text-cyan">{c}</span>
                  <span>
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-white/80">#{i + 1}</span>
                    <span className="block font-serif text-lg font-bold">{t(riasecLabels[c].name)}</span>
                    <span className="mt-1 block text-sm text-white/75">{t(riasecLabels[c].short)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section>
        <Container className="py-16 md:py-20">
          <h2 className="text-center font-serif text-[28px] font-semibold leading-[1.4] text-primary md:text-[36px]">{t("Fields that fit you")}</h2>
          <p className="mt-3 text-center font-bold tracking-[0.05em]">{t("Ranked by your interests and favourite subjects")}</p>
          <ol className="mt-10 grid gap-5 md:grid-cols-2">
            {top.map((id, i) => {
              const f = getField(id);
              return (
                <li key={id} className={i === 0 ? "md:col-span-2" : ""}>
                  <Link
                    href={`/discover/fields/${id}`}
                    className="group flex h-full gap-5 rounded-[18px] border border-line p-6 transition-all duration-200 ease-in-out hover:shadow-[0_10px_24px_-12px_rgba(43,45,74,0.45)]"
                  >
                    <span className="font-serif text-[40px] font-bold leading-none text-magenta/80">{i + 1}</span>
                    <span className="flex-1">
                      <span className="block font-serif text-xl font-bold transition-colors group-hover:text-primary-hover">{t(f.label)}</span>
                      <span className="mt-1 block text-muted">{t(f.description)}</span>
                      <span className="mt-4 flex flex-wrap gap-1.5">
                        {f.careers.map((c) => (
                          <span key={c} className="rounded-full bg-sand px-2.5 py-0.5 text-xs">
                            {t(c)}
                          </span>
                        ))}
                      </span>
                      {f.subjects.length > 0 && (
                        <span className="mt-3 block text-sm text-muted">
                          {t("Helpful subjects: {subjects}", { subjects: f.subjects.map((x) => t(x)).join(", ") })}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <div className="mt-12 flex flex-col items-center gap-4">
            <Button href={`/wizard?fields=${top.slice(0, 3).join(",")}`} variant="solid">
              {t("Find programmes in these fields")}
            </Button>
            <Link href="/discover/assessment" className="font-semibold text-primary underline underline-offset-4">
              {t("Retake the assessment")}
            </Link>
            <p className="mt-4 max-w-xl text-center text-sm text-muted">
              {t("Interests are one input. Consider your grades, what you enjoy studying, and talk to people who work in these fields before deciding.")}
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
