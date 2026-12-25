// Bulgarian admission scores (бал). Each formula is one university's published
// rule for one intake, with the official page it was read from.

import type { Evidence } from "@/lib/evidence";
import type { FieldId } from "@/lib/types";

export const scoreSubjects = [
  "bulgarian", "mathematics", "biology", "chemistry", "physics", "informatics", "information-technology",
  "geography", "history", "philosophy", "english", "german", "french", "spanish", "russian", "italian",
  "foreign-language", "drawing", "other",
] as const;
export type ScoreSubject = (typeof scoreSubjects)[number];

/** One grade the student can enter. */
export type ScoreInput = {
  kind: "matura" | "entrance_exam" | "diploma_subject" | "diploma_average";
  /** Required except for diploma_average. "foreign-language" means any language the university accepts. */
  subject?: ScoreSubject;
  /** Official name of the exam when the subject alone is not enough, in Bulgarian. */
  name?: string;
  /** Default: the 2–6 school scale. "points100": 0–100 points used as they are. */
  scale?: "six" | "points100";
  /** Lowest grade the university accepts for this input. */
  min?: number;
};

/** weight × the best grade among anyOf. */
export type ScoreTerm = { weight: number; anyOf: ScoreInput[] };

/** One permitted way to build the score; the student's result is the best option they qualify for. */
export type ScoreOption = { id: string; label: string; terms: ScoreTerm[]; constant?: number };

export type ScoreCutoff = {
  academicYear: string;
  /** Official specialty name, in Bulgarian. */
  specialty: string;
  /** For example "First ranking"; as the source describes it, in English. */
  round: string;
  quota: "state" | "paid" | "unknown";
  group: "all" | "women" | "men";
  studyMode: "full_time" | "part_time" | "distance" | "unknown";
  /** Lowest admitted score. */
  score: number;
  evidence: Evidence[];
};

export type ScoreFormula = {
  id: string;
  universityId: string;
  /** Official specialty names, in Bulgarian, that this formula covers. */
  specialties: string[];
  fieldIds: FieldId[];
  /** Catalogue programmes that use it. */
  programmeIds: string[];
  /** The intake the rule is published for, e.g. "2027/28". Never relabel an older rule. */
  academicYear: string;
  maxScore: number;
  options: ScoreOption[];
  /** Extra conditions the calculator can't check, in plain English. */
  notes: string[];
  cutoffs: ScoreCutoff[];
  evidence: Evidence[];
  status: "sourced";
  checkedAt: string;
};
