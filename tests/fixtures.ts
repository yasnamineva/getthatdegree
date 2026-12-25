import type { DateRecord, Evidence, ProgrammeRecord, FeeRecord, RequirementRecord } from "@/lib/evidence";

export const TODAY = "2026-12-23";

export const evidence = (over: Partial<Evidence> = {}): Evidence => ({
  url: "https://uni.example/dates",
  title: "Dates",
  tier: 1,
  checkedAt: "2026-12-20",
  excerpt: "Apply by 1 May 2027.",
  ...over,
});

export const date = (over: Partial<DateRecord> = {}): DateRecord => ({
  id: "application-close",
  label: "Application deadline",
  type: "application_close",
  date: "2027-05-01",
  time: null,
  timezone: null,
  academicYear: "2027/28",
  intake: "September 2027",
  applicantCategory: "EU applicants",
  status: "confirmed",
  evidence: [evidence()],
  ...over,
});

export const record = (over: Partial<ProgrammeRecord> = {}): ProgrammeRecord => ({
  programmeId: "uva-psychology",
  officialTitle: "Psychology",
  award: "BSc",
  degreeLevel: "bachelor",
  campus: "Amsterdam",
  teachingLanguages: ["English"],
  durationYears: 3,
  studyMode: "full_time",
  academicYear: "2027/28",
  intake: "September 2027",
  activeForIntake: true,
  programmeUrl: "https://uni.example/p",
  admissionsUrl: "https://uni.example/a",
  applicationPortal: null,
  requirements: [],
  fees: [],
  dates: [date()],
  scholarshipsUrl: null,
  confidence: "low",
  unresolvedQuestions: [],
  status: "needs_review",
  checkedAt: "2026-12-20",
  ...over,
});

export const fee = (over: Partial<FeeRecord> = {}): FeeRecord => ({
  id: "tuition",
  kind: "tuition",
  label: "Tuition fee",
  feeCategory: "EU students",
  appliesToBulgarian: true,
  amount: 2600,
  currency: "EUR",
  period: "year",
  academicYear: "2027/28",
  status: "sourced",
  evidence: [evidence()],
  ...over,
});

export const requirement = (over: Partial<RequirementRecord> = {}): RequirementRecord => ({
  id: "english",
  type: "language",
  summary: "You need good English.",
  mandatory: "required",
  applicantCategory: "All applicants",
  status: "sourced",
  evidence: [evidence()],
  ...over,
});
