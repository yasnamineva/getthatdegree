import type { FieldId, RouteId, StudyLevel } from "@/lib/types";

/** Names a programme; every admissions fact comes from its sourced record. */
export type ProgrammeDraft = {
  id: string;
  universityId: string;
  name: string;
  level?: StudyLevel;
  field: string;
  fieldId: FieldId;
  language?: string;
  durationYears: number;
  intake: string;
  route: string;
  routeId: RouteId;
};
