import Link from "@/components/link";
import { getT } from "@/i18n/server";
import { scoreFormulas } from "@/lib/scores";

/** Link to this programme's formula in the calculator. Renders nothing when we don't have one. */
export async function ScoreLink({ programmeId }: { programmeId: string }) {
  const formula = scoreFormulas.find((f) => f.programmeIds.includes(programmeId));
  if (!formula) return null;
  const t = await getT();
  return (
    <div className="rounded-[18px] border border-primary/30 bg-primary/5 p-5">
      <p className="font-serif text-lg font-bold">{t("What is your score for this programme?")}</p>
      <p className="mt-1 text-sm">
        {formula.cutoffs.length > 0
          ? t("Enter your grades and see your admission score next to the lowest admitted scores of past years.")
          : t("Enter your grades and see your admission score with the university's own formula.")}
      </p>
      <Link href={`/score#${programmeId}`} className="mt-3 inline-block font-semibold text-primary underline underline-offset-2 hover:text-primary-hover">
        {t("Work out my score")}
      </Link>
    </div>
  );
}
