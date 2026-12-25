import type { ProgrammeRecord } from "@/lib/evidence";

export type Region = "bulgaria" | "europe" | "global";

/**
 * "verified" means a person approved it; "needs-review" is taken from official pages
 * and checked again automatically; "unverified" means we hold no sourced data.
 */
export type VerificationStatus = "verified" | "needs-review" | "unverified";

export type StudyLevel = "bachelor" | "master";

export type University = {
  id: string;
  name: string;
  city: string;
  country: string;
  region: Region;
  website: string;
};

export type DeadlineKind = "application" | "scholarship" | "exam" | "documents";

/** A date an official page confirms for this exact intake. Unconfirmed dates live only in the record. */
export type Deadline = {
  id: string;
  label: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  kind: DeadlineKind;
  /** "HH:MM", only when the source states it. */
  time: string | null;
  /** IANA zone, only when the source makes it clear. */
  timezone: string | null;
  academicYear: string;
  intake: string;
  applicantCategory: string;
  sourceUrl: string;
  checkedAt: string;
};

export type Programme = {
  id: string;
  universityId: string;
  name: string;
  level: StudyLevel;
  /** Display name of the field, e.g. "Computer Science". */
  field: string;
  fieldId: FieldId;
  language: string;
  durationYears: number;
  /** Yearly tuition for a Bulgarian (EU) citizen in euros; null when we have no sourced fee. */
  tuitionEurPerYear: number | null;
  intake: string;
  applicationRoute: string;
  routeId: RouteId;
  entry?: EntryRequirements;
  requirements: string[];
  documents: string[];
  deadlines: Deadline[];
  sourceUrl: string;
  /** Date the official pages were read; null without a record. */
  lastVerified: string | null;
  status: VerificationStatus;
  /** Sourced requirements, fees and dates with their evidence. */
  record?: ProgrammeRecord;
};

export type PackageId = "free" | "plus" | "guided";
export type PaidPackageId = Exclude<PackageId, "free">;

export type Package = {
  id: PackageId;
  name: string;
  price: number;
  consultations: number;
  scope: string;
  tagline: string;
  features: string[];
};

/** §5.4. Finer detail (conditional, waitlisted...) is an ApplicationOutcome, see application-status.ts. */
export type ApplicationStatus =
  | "considering"
  | "preparing"
  | "ready_to_submit"
  | "submitted"
  | "awaiting_decision"
  | "offer_received"
  | "rejected"
  | "withdrawn"
  | "enrolled";

export type HelpLevel = "self" | "consultations" | "full";

export type StudentProfile = {
  name: string;
  email: string;
  level: StudyLevel;
  field: string;
  intake: string;
  countries: string[];
  plannedApplications: number;
  help: HelpLevel;
};

// ---------------------------------------------------------------------------
// Shared taxonomy (see ROADMAP.md, M2–M6). Modules reference these ids so the
// profile, wizard, catalog and organiser stay connected.

/** Broad study fields, loosely following ISCED-F 2013 (see src/lib/fields.ts). */
export type FieldId =
  | "computing"
  | "engineering"
  | "mathematics"
  | "natural-sciences"
  | "medicine"
  | "health"
  | "psychology"
  | "business"
  | "economics"
  | "law"
  | "social-sciences"
  | "media"
  | "humanities"
  | "languages"
  | "arts-design"
  | "architecture"
  | "education"
  | "environment"
  | "hospitality";

/** Holland / RIASEC interest codes used by the Discover assessment. */
export type Riasec = "R" | "I" | "A" | "S" | "E" | "C";

/** Application routes; templates live in src/lib/routes.ts. */
export type RouteId =
  | "bg-direct"
  | "ucas"
  | "studielink"
  | "uni-assist"
  | "de-direct"
  | "universitaly"
  | "optagelse"
  | "dreamapply"
  | "eu-direct"
  | "common-app"
  | "ouac"
  | "intl-direct";

export type LanguageTestId =
  | "ielts"
  | "toefl"
  | "cambridge"
  | "pte"
  | "duolingo"
  | "testdaf"
  | "dsh"
  | "goethe"
  | "delf-dalf"
  | "dele"
  | "cils"
  | "nt2";

/** Structured entry requirements used for matching and test planning. */
export type EntryRequirements = {
  /** Minimum on the Bulgarian 2–6 scale (успех), only when the university itself publishes it. */
  minGradeBg?: number;
  /** Any one of these satisfies the language requirement. */
  languageTests?: { test: LanguageTestId; min: number }[];
  admissionTests?: string[];
  requiredSubjects?: string[];
  interview?: boolean;
  portfolio?: boolean;
  numerusFixus?: boolean;
};

export type GradeEntry = { subject: string; grade: number };

export type LanguageCertificate = { id: string; test: LanguageTestId; score: number; date: string };

export type TestRecord = {
  id: string;
  test: string;
  status: "planned" | "booked" | "taken";
  date?: string;
  score?: string;
};

export type ActivityKind = "olympiad" | "volunteering" | "work" | "project" | "award" | "sport" | "arts" | "leadership" | "other";

export type Activity = {
  id: string;
  kind: ActivityKind;
  title: string;
  organisation?: string;
  start?: string;
  end?: string;
  description: string;
};

/** The detailed "applicant passport" (M2). Everything optional: filled over time. */
export type ProfileDetails = {
  birthDate?: string;
  nationality?: string;
  euCitizen?: boolean;
  school?: string;
  schoolType?: "profiled" | "vocational" | "general" | "ib" | "foreign";
  grade?: number;
  graduationYear?: number;
  /** Overall average on the Bulgarian 2–6 scale. */
  averageGrade?: number;
  grades: GradeEntry[];
  languages: LanguageCertificate[];
  tests: TestRecord[];
  activities: Activity[];
  /** CV extras (M7). */
  cvSummary?: string;
  skills?: string[];
  hobbies?: string;
  phone?: string;
  city?: string;
};

export type ScholarshipNeed = "essential" | "helpful" | "no";

/** Answers from the University Wizard (M4). */
export type WizardAnswers = {
  level: StudyLevel;
  intakeYear: number;
  fields: FieldId[];
  regions: Region[];
  countries: string[];
  englishOnly: boolean;
  otherLanguages: string[];
  /** Tuition + living, EUR per year. */
  budgetEurPerYear: number;
  willingToBorrow: boolean;
  averageGrade?: number;
  scholarship: ScholarshipNeed;
  priorities: ("ranking" | "cost" | "city" | "career" | "research" | "english")[];
  citySize: "big" | "medium" | "small" | "any";
  completedAt?: string;
};

/** Result of the Discover interest assessment (M3). */
export type AssessmentResult = {
  scores: Record<Riasec, number>;
  /** Top three codes, strongest first, e.g. ["I", "R", "C"]. */
  code: Riasec[];
  fields: FieldId[];
  completedAt: string;
};

/** Writing Studio documents (M7). */
export type LetterKind = "motivation" | "ucas" | "common-app" | "scholarship" | "supplemental" | "referee";

export type Letter = {
  id: string;
  kind: LetterKind;
  title: string;
  /** Programmes this text is used for; drives tailoring checks. */
  programmeIds: string[];
  body: string;
  /** Answers to the brainstorm prompts, keyed by prompt id. */
  notes: Record<string, string>;
  updatedAt: string;
  /** Snapshots for version history, newest last (capped). */
  versions: { at: string; body: string }[];
  /** Every use of the AI coach on this text (transparency log). */
  aiLog?: import("@/lib/essay-coach").CoachLogEntry[];
};

/** Answers from the careers quiz (M3b). Interests come from the Discover assessment. */
export type CareerPrefs = {
  values: ("helping" | "creating" | "earning" | "independence" | "security" | "impact" | "variety" | "leading")[];
  /** 0–1: people vs things, hands-on vs desk, outdoors, structured vs open. */
  style: { people: number; hands: number; outdoors: number; structure: number };
  route: "university" | "vocational" | "open";
  /** Let job outlook and AI resilience weigh more in the ranking. */
  futureLens: boolean;
  completedAt: string;
};
