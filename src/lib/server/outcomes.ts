// Shared outcomes: validation, the student's own rows, and the released
// figures. The rules that protect the figures live in the database
// (supabase/migrations/20261224120000_outcomes.sql).

import type { SupabaseClient } from "@supabase/supabase-js";
import { getProgramme } from "@/lib/catalog";
import { asksForScore, OUTCOME_CONSENT_VERSION, outcomeDecisions, roundScore, type DiplomaType, type OutcomeDecision, type SharedOutcome } from "@/lib/outcomes";
import type { GradeBand } from "@/lib/grades";
import { ApiError, fromDb } from "./errors";
import { list, nullable, num, obj, oneOf, slug, str, type Infer } from "./validate";

const month = str({ pattern: /^20\d\d-(0[1-9]|1[0-2])$/ });

/** Only these fields exist: anything else in the body, such as a name or a note, is refused. */
export const sharedInput = obj({
  consentVersion: str({ max: 40 }),
  outcomes: list(
    obj({
      programmeId: slug,
      intakeYear: num({ min: 2025, max: 2100, int: true }),
      decision: oneOf(...outcomeDecisions),
      decidedMonth: nullable(month),
      gradeBand: nullable(oneOf("excellent", "very good", "good", "average")),
      diplomaType: nullable(oneOf("bulgarian", "ib", "foreign")),
      score: nullable(num({ min: 1, max: 1000, int: true })),
    }),
    { max: 50 },
  ),
});

type SharedRow = {
  programme_id: string;
  intake_year: number;
  decision: OutcomeDecision;
  decided_month: string | null;
  grade_band: GradeBand | null;
  diploma_type: DiplomaType | null;
  score: number | null;
};

const toOutcome = (r: SharedRow): SharedOutcome => ({
  programmeId: r.programme_id,
  intakeYear: r.intake_year,
  decision: r.decision,
  decidedMonth: r.decided_month?.slice(0, 7) ?? null,
  gradeBand: r.grade_band,
  diplomaType: r.diploma_type,
  score: r.score,
});

const invalid = (why: string) => new ApiError("invalid", why);

export async function saveShared(input: Infer<typeof sharedInput>, { today, db }: { today: string; db: Pick<SupabaseClient, "rpc"> }): Promise<SharedOutcome[]> {
  // Agreeing to an older text isn't consent to this one.
  if (input.consentVersion !== OUTCOME_CONSENT_VERSION) throw new ApiError("conflict", "The consent text has changed. Reload the page and read it again.");
  if (new Set(input.outcomes.map((o) => o.programmeId)).size !== input.outcomes.length) throw invalid("Each programme can appear once.");
  for (const o of input.outcomes) {
    const programme = getProgramme(o.programmeId);
    if (!programme) throw new ApiError("not_found");
    if (o.decidedMonth && o.decidedMonth > today.slice(0, 7)) throw invalid("The month can't be in the future.");
    if (o.score !== null && (!asksForScore(programme) || o.score !== roundScore(o.score))) throw invalid("The score must be rounded, and only Bulgarian universities have one.");
  }
  const { data, error } = await db.rpc("share_outcomes", {
    p_consent_version: input.consentVersion,
    p_rows: input.outcomes.map((o) => ({
      programme_id: o.programmeId,
      intake_year: o.intakeYear,
      decision: o.decision,
      decided_month: o.decidedMonth && `${o.decidedMonth}-01`,
      grade_band: o.gradeBand,
      diploma_type: o.diplomaType,
      score: o.score,
    })),
  });
  if (error) throw fromDb(error);
  return (data as SharedRow[]).map(toOutcome);
}

/** Row-level security limits both of these to the signed-in student; the filter is a second lock. */
export async function readShared(db: SupabaseClient, userId: string): Promise<SharedOutcome[]> {
  const { data, error } = await db
    .from("shared_outcomes")
    .select("programme_id, intake_year, decision, decided_month, grade_band, diploma_type, score")
    .eq("user_id", userId)
    .order("programme_id");
  if (error) throw fromDb(error);
  return (data as SharedRow[]).map(toOutcome);
}

export async function deleteShared(db: SupabaseClient, userId: string) {
  const { error } = await db.from("shared_outcomes").delete().eq("user_id", userId);
  if (error) throw fromDb(error);
}

/** Released figures, rounded down to a multiple of 5. Both groups hold at least 10 students. */
export type OutcomeFigures = { intakeYear: number; students: number; offers: number; notAdmitted: number };

const MIN_GROUP = 10;

/** The newest released figures, null when there are none, or "unavailable" when we couldn't ask. */
export async function readFigures(db: Pick<SupabaseClient, "rpc"> | null, programmeId: string): Promise<OutcomeFigures | null | "unavailable"> {
  if (!db) return null;
  const { data, error } = await db.rpc("programme_outcomes", { p_programme_id: programmeId });
  if (error) return "unavailable";
  const row = (data as { intake_year: number; students: number; offers: number; not_admitted: number }[])[0];
  // The database already guarantees this; a mistake there must still not reach a page.
  if (!row || row.offers < MIN_GROUP || row.not_admitted < MIN_GROUP) return null;
  return { intakeYear: row.intake_year, students: row.students, offers: row.offers, notAdmitted: row.not_admitted };
}
