// Evidence model for admissions data (instructions §8, §10.1, §11).
// Every critical value carries where it came from, when it was checked and how
// far it can be relied on. A value we could not source is null, never a guess.

/** Review state of a whole programme record (§5.11). Only a human reviewer may set verified or published. */
export type RecordStatus = "draft" | "researching" | "needs_review" | "verified" | "published" | "stale" | "withdrawn" | "archived";

/** How well one value is supported by its source. */
export type FieldStatus = "sourced" | "conflicting" | "unverified";

/** §5.5. `confirmed` = an official page states this date for this exact intake. */
export type DateStatus = "confirmed" | "estimated" | "user_reported" | "unverified" | "expired";

/** 1 official university or authority, 2 official central application service, 3 reputable secondary, 4 informal. */
export type SourceTier = 1 | 2 | 3 | 4;

/** Evidence quality, never a probability of admission. */
export type Confidence = "high" | "medium" | "low" | "unknown";

export type Evidence = {
  url: string;
  title: string;
  tier: SourceTier;
  /** ISO date the page was opened and read. */
  checkedAt: string;
  /** Short exact quote (max ~300 characters) that supports the value. */
  excerpt: string;
};

export type RequirementType =
  | "academic"
  | "subject"
  | "language"
  | "admission_test"
  | "selection"
  | "interview"
  | "portfolio"
  | "document"
  | "other";

export type RequirementRecord = {
  /** Unique within the programme, kebab-case. */
  id: string;
  type: RequirementType;
  /** One faithful plain-English sentence. */
  summary: string;
  mandatory: "required" | "conditional" | "optional";
  /** For conditional items: when it applies. */
  condition?: string;
  /** Who the rule is for, in the source's terms, e.g. "EU applicants", "Bulgarian Diploma za Sredno Obrazovanie". */
  applicantCategory: string;
  status: FieldStatus;
  evidence: Evidence[];
  /** Machine-comparable part, only when the source states it outright. */
  value?: {
    /** Minimum overall diploma average on the Bulgarian 2–6 scale, only if the source itself gives it on that scale. */
    minGradeBg?: number;
    subjects?: string[];
    /** Any one satisfies the requirement. `test` is a LanguageTestId. */
    languageTests?: { test: string; min: number; components?: string }[];
    admissionTest?: string;
    /** For type "document": who must provide it. */
    responsible?: ResponsibleParty;
    /** Format or specification, if stated. */
    format?: string;
  };
};

export type ResponsibleParty = "student" | "school" | "referee" | "translator" | "university" | "test_provider";

export type FeeRecord = {
  id: string;
  kind: "tuition" | "application_fee" | "deposit" | "other";
  label: string;
  /** Category in the source's terms, e.g. "EU/EEA statutory fee", "International". */
  feeCategory: string;
  /** Whether a Bulgarian (EU) citizen resident in Bulgaria falls in this category, per the source. */
  appliesToBulgarian: boolean | null;
  /** Null when not published or not found. */
  amount: number | null;
  /** ISO 4217, as published. */
  currency: string | null;
  period: "year" | "semester" | "total" | "once" | null;
  /** e.g. "2027/28". Null when the source shows an amount without a year: say so, never assume one. */
  academicYear: string | null;
  status: FieldStatus;
  /** The top of an income-based scale: always show it as "up to". */
  isMaximum?: boolean;
  note?: string;
  evidence: Evidence[];
};

export type DateType =
  | "application_open"
  | "application_close"
  | "document_upload"
  | "payment"
  | "scholarship"
  | "housing"
  | "test_booking"
  | "selection"
  | "decision"
  | "enrolment";

export type DateRecord = {
  id: string;
  label: string;
  type: DateType;
  /** ISO date. Null when this intake's date isn't published. Never last year's date. */
  date: string | null;
  /** "HH:MM", only when stated. */
  time: string | null;
  /** IANA zone, only when stated or unambiguous from the source. */
  timezone: string | null;
  academicYear: string;
  intake: string;
  applicantCategory: string;
  status: DateStatus;
  /** Set when official pages disagree; the date must then be null. */
  conflict?: string;
  note?: string;
  evidence: Evidence[];
};

export type ProgrammeRecord = {
  programmeId: string;
  officialTitle: string;
  award: string | null;
  degreeLevel: "bachelor" | "master";
  campus: string;
  teachingLanguages: string[];
  durationYears: number | null;
  studyMode: "full_time" | "part_time" | null;
  academicYear: string;
  intake: string;
  /** Null when we couldn't confirm that the programme takes students for this intake. */
  activeForIntake: boolean | null;
  programmeUrl: string;
  admissionsUrl: string;
  applicationPortal: { name: string; url: string } | null;
  requirements: RequirementRecord[];
  fees: FeeRecord[];
  dates: DateRecord[];
  scholarshipsUrl: string | null;
  confidence: Confidence;
  unresolvedQuestions: string[];
  status: RecordStatus;
  checkedAt: string;
  /** The day a fact last changed; a check that finds everything the same leaves it alone. The sitemap shows it. */
  changedAt?: string;
  /** Filled only by a human decision in the admin console. */
  review?: { decision: "approved"; reviewedAt: string };
};

/** Days after which a check is too old to rely on (§5.11 review cadence). */
export const freshnessDays = { dates: 31, record: 92 } as const;

export function daysOld(checkedAt: string, today: string) {
  return Math.floor((Date.parse(today) - Date.parse(checkedAt)) / 86_400_000);
}

export const isStaleDate = (checkedAt: string, today: string) => daysOld(checkedAt, today) > freshnessDays.dates;
export const isStaleRecord = (checkedAt: string, today: string) => daysOld(checkedAt, today) > freshnessDays.record;

/** The status to show today: a date in the past is expired whatever was stored. */
export function effectiveDateStatus(d: { date: string | null; status: DateStatus }, today: string): DateStatus {
  if (!d.date) return "unverified";
  return d.date < today ? "expired" : d.status;
}

/** True only after a human approved the record and while it is still fresh. */
export function isHumanVerified(record: ProgrammeRecord, today: string) {
  return (record.status === "verified" || record.status === "published") && Boolean(record.review) && !isStaleRecord(record.checkedAt, today);
}
