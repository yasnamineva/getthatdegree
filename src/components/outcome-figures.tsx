import { cacheLife } from "next/cache";
import { getT } from "@/i18n/server";
import { readFigures } from "@/lib/server/outcomes";
import { getAdminSupabase } from "@/lib/supabase/admin";

async function figures(programmeId: string) {
  "use cache";
  const result = await readFigures(getAdminSupabase(), programmeId);
  // Figures are released once a year; a failed read is asked again soon.
  if (result === "unavailable") {
    cacheLife("minutes");
    return null;
  }
  cacheLife("days");
  return result;
}

/** What students told us happened. Renders nothing until figures are released for this programme. */
export async function ProgrammeOutcomes({ programmeId }: { programmeId: string }) {
  const f = await figures(programmeId);
  if (!f) return null;
  const t = await getT();
  return (
    <section aria-labelledby="outcomes-title" className="rounded-[18px] border border-line bg-background p-6">
      <h2 id="outcomes-title" className="font-serif text-2xl font-bold">
        {t("What students told us")}
      </h2>
      <p className="mt-2 text-sm text-muted">{t("Self-reported by at least {n} students who applied to start in {year}.", { n: f.students, year: f.intakeYear })}</p>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        {[
          { label: t("got an offer, with or without conditions"), n: f.offers },
          { label: t("were turned down or put on a waiting list"), n: f.notAdmitted },
        ].map((g) => (
          <div key={g.label} className="flex flex-col-reverse justify-end rounded-[18px] bg-sand p-4">
            <dt className="text-sm">{g.label}</dt>
            <dd className="font-serif text-3xl">{t("at least {n}", { n: g.n })}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm leading-[1.6] text-foreground/80">
        {t("These are GetThatDegree students who chose to share, not all applicants. We don't check what they told us, and we round the numbers down. They are not your chance of getting in.")}
      </p>
    </section>
  );
}
