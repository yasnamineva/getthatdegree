// Shape check for a ProgrammeRecord sent to the admin API. Whether its values
// are good enough to review is decided by checkRecord() in record-quality.ts.

import type { DateRecord, Evidence, FeeRecord, ProgrammeRecord, RequirementRecord } from "@/lib/evidence";
import { ApiError } from "./errors";
import { bool, httpsUrl, isoDate, list, nullable, num, obj, oneOf, optional, slug, str, type Infer, type Validator } from "./validate";

const text = str({ max: 1000 });
const short = str({ max: 200 });

const evidence = list(
  obj({ url: httpsUrl, title: short, tier: oneOf(1, 2, 3, 4), checkedAt: isoDate, excerpt: str({ max: 600 }) }),
  { max: 10 },
);
const fieldStatus = oneOf("sourced", "conflicting", "unverified");

const shape = {
  programmeId: slug,
  officialTitle: short,
  award: nullable(short),
  degreeLevel: oneOf("bachelor", "master"),
  campus: short,
  teachingLanguages: list(short, { max: 10 }),
  durationYears: nullable(num({ min: 0.5, max: 10 })),
  studyMode: nullable(oneOf("full_time", "part_time")),
  academicYear: str({ max: 7 }),
  intake: short,
  activeForIntake: nullable(bool),
  programmeUrl: httpsUrl,
  admissionsUrl: httpsUrl,
  applicationPortal: nullable(obj({ name: short, url: httpsUrl })),
  requirements: list(
    obj({
      id: slug,
      type: oneOf("academic", "subject", "language", "admission_test", "selection", "interview", "portfolio", "document", "other"),
      summary: text,
      mandatory: oneOf("required", "conditional", "optional"),
      condition: optional(text),
      applicantCategory: short,
      status: fieldStatus,
      evidence,
      value: optional(
        obj({
          minGradeBg: optional(num({ min: 2, max: 6 })),
          subjects: optional(list(short, { max: 20 })),
          languageTests: optional(list(obj({ test: short, min: num({ min: 0, max: 1000 }), components: optional(short) }), { max: 20 })),
          admissionTest: optional(short),
          responsible: optional(oneOf("student", "school", "referee", "translator", "university", "test_provider")),
          format: optional(text),
        }),
      ),
    }),
    { max: 60 },
  ),
  fees: list(
    obj({
      id: slug,
      kind: oneOf("tuition", "application_fee", "deposit", "other"),
      label: short,
      feeCategory: short,
      appliesToBulgarian: nullable(bool),
      amount: nullable(num({ min: 0, max: 1_000_000 })),
      currency: nullable(str({ pattern: /^[A-Z]{3}$/ })),
      period: nullable(oneOf("year", "semester", "total", "once")),
      academicYear: nullable(str({ max: 7 })),
      status: fieldStatus,
      isMaximum: optional(bool),
      note: optional(text),
      evidence,
    }),
    { max: 30 },
  ),
  dates: list(
    obj({
      id: slug,
      label: short,
      type: oneOf("application_open", "application_close", "document_upload", "payment", "scholarship", "housing", "test_booking", "selection", "decision", "enrolment"),
      date: nullable(isoDate),
      time: nullable(str({ pattern: /^\d{2}:\d{2}$/ })),
      timezone: nullable(short),
      academicYear: str({ max: 7 }),
      intake: short,
      applicantCategory: short,
      status: oneOf("confirmed", "estimated", "user_reported", "unverified", "expired"),
      conflict: optional(text),
      note: optional(text),
      evidence,
    }),
    { max: 40 },
  ),
  scholarshipsUrl: nullable(httpsUrl),
  confidence: oneOf("high", "medium", "low", "unknown"),
  unresolvedQuestions: list(text, { max: 40 }),
  checkedAt: isoDate,
  changedAt: optional(isoDate),
};

const content = obj(shape);

// Fails to compile when evidence.ts gains a field this schema would refuse.
type Parsed = Infer<typeof content>;
type Unknown<Type, Schema> = Exclude<keyof Type, keyof Schema>;
type Drift =
  | Exclude<Unknown<ProgrammeRecord, Parsed>, "status" | "review">
  | Unknown<RequirementRecord, Parsed["requirements"][number]>
  | Unknown<NonNullable<RequirementRecord["value"]>, NonNullable<Parsed["requirements"][number]["value"]>>
  | Unknown<FeeRecord, Parsed["fees"][number]>
  | Unknown<DateRecord, Parsed["dates"][number]>
  | Unknown<Evidence, Parsed["dates"][number]["evidence"][number]>;
export const schemaDrift: [Drift] extends [never] ? null : Drift = null;

/** Status and review belong to the workflow, so whatever the caller sent for them is refused. */
export const recordContent: Validator<ProgrammeRecord> = (value, path) => {
  if (value && typeof value === "object" && ("status" in value || "review" in value))
    throw new ApiError("invalid", "status and review are set by the review workflow, not by an edit");
  return { ...content(value, path), status: "needs_review" };
};

/** Applies a patch of whole top-level fields to a stored version and validates the result. */
export function patchRecord(current: ProgrammeRecord, patch: Record<string, unknown>): ProgrammeRecord {
  if ("programmeId" in patch) throw new ApiError("invalid", "programmeId can't change");
  if ("status" in patch || "review" in patch) return recordContent(patch, "patch");
  const base: Record<string, unknown> = { ...current };
  delete base.status;
  delete base.review;
  return recordContent({ ...base, ...patch }, "");
}
