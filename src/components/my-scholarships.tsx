"use client";

import Link from "@/components/link";
import { DeadlineText } from "@/components/scholarship-deadline";
import { useT } from "@/i18n/client";
import { documentsOf, getScholarship } from "@/lib/scholarships";
import { useHydrated, useStudent } from "@/lib/student-store";

/** The scholarships in the student's plan, with their deadline and how many documents are ready. Nothing until one is added. */
export function MyScholarships() {
  const t = useT();
  const hydrated = useHydrated();
  const { savedScholarships, scholarshipDocuments } = useStudent();
  const saved = savedScholarships.map(getScholarship).filter((s) => s !== undefined);
  if (!hydrated || saved.length === 0) return null;
  return (
    <section aria-labelledby="my-scholarships" className="rounded-[18px] border border-line bg-background p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="my-scholarships" className="font-serif text-2xl font-bold">{t("My scholarships")}</h2>
        <Link href="/scholarships" className="text-sm font-semibold text-primary hover:text-primary-hover">{t("All scholarships")} →</Link>
      </div>
      <ul className="mt-4 divide-y divide-line">
        {saved.map((s) => {
          const documents = documentsOf(s);
          const ready = documents.filter((d) => scholarshipDocuments[`${s.id}:${d.id}`]).length;
          return (
            <li key={s.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="min-w-0">
                <Link href={`/scholarships/${s.id}`} className="font-semibold hover:text-primary">{t(s.name)}</Link>
                {documents.length > 0 && <p className="text-sm text-muted">{t("{ready} of {n} documents ready", { ready, n: documents.length })}</p>}
              </div>
              <p className="text-sm font-semibold sm:max-w-[46%] sm:text-right"><DeadlineText scholarship={s} /></p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
