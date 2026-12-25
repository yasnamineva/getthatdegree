import { describe, expect, it } from "vitest";
import { degree, estimate, feeText, firstYear, money, tuitionText } from "@/lib/budget";
import { getProgramme, programmes } from "@/lib/catalog";
import { compareRequirement, compareWithProfile, english } from "@/lib/eligibility";
import type { Evidence, ProgrammeRecord, RequirementRecord } from "@/lib/evidence";
import { assessProgramme, commonGaps, deadlineInfo, matchProgrammes, matchWeights, teachingLanguage } from "@/lib/matching";
import type { Deadline, ProfileDetails, Programme, WizardAnswers } from "@/lib/types";

const today = "2026-12-23";
const evidence: Evidence[] = [{ url: "https://www.example.edu/a", title: "Admissions", tier: 1, checkedAt: "2026-12-20", excerpt: "quote" }];
const req = (over: Partial<RequirementRecord>): RequirementRecord => ({
  id: "x",
  type: "academic",
  summary: "Rule",
  mandatory: "required",
  applicantCategory: "EU applicants",
  status: "sourced",
  evidence,
  ...over,
});
const grade = req({ id: "grade", value: { minGradeBg: 5 } });
const maths = req({ id: "maths", type: "subject", value: { subjects: ["Mathematics"] } });
const ielts = req({ id: "ielts", type: "language", value: { languageTests: [{ test: "ielts", min: 6.5 }] } });

const record: ProgrammeRecord = {
  programmeId: "p",
  officialTitle: "Testing",
  award: null,
  degreeLevel: "bachelor",
  campus: "Amsterdam",
  teachingLanguages: ["English"],
  durationYears: 3,
  studyMode: "full_time",
  academicYear: "2027/28",
  intake: "September 2027",
  activeForIntake: true,
  programmeUrl: "https://www.example.edu/p",
  admissionsUrl: "https://www.example.edu/a",
  applicationPortal: null,
  requirements: [grade, maths, ielts],
  fees: [
    { id: "f", kind: "tuition", label: "Tuition", feeCategory: "EU", appliesToBulgarian: true, amount: 2601, currency: "EUR", period: "year", academicYear: "2027/28", status: "sourced", evidence },
  ],
  dates: [],
  scholarshipsUrl: null,
  confidence: "high",
  unresolvedQuestions: [],
  status: "needs_review",
  checkedAt: "2026-12-20",
};
const deadline = (date: string): Deadline => ({
  id: "d",
  label: "Apply",
  date,
  kind: "application",
  time: null,
  timezone: null,
  academicYear: "2027/28",
  intake: "September 2027",
  applicantCategory: "EU",
  sourceUrl: evidence[0].url,
  checkedAt: "2026-12-20",
});
const base = programmes.find((p) => p.universityId === "uva")!;
const programme = (over: Partial<Programme> = {}, rec: Partial<ProgrammeRecord> = {}): Programme => ({
  ...base,
  language: "English",
  intake: "September 2027",
  tuitionEurPerYear: 2601,
  deadlines: [deadline("2027-05-01")],
  record: { ...record, ...rec },
  ...over,
});
const details: ProfileDetails = {
  averageGrade: 5.5,
  grades: [{ subject: "mathematics", grade: 6 }],
  languages: [{ id: "1", test: "ielts", score: 7, date: "2026-06-01" }],
  tests: [],
  activities: [],
};
const answers: WizardAnswers = {
  level: base.level,
  intakeYear: 2027,
  fields: [base.fieldId],
  regions: ["europe"],
  countries: [],
  englishOnly: true,
  otherLanguages: [],
  budgetEurPerYear: 30000,
  willingToBorrow: false,
  scholarship: "helpful",
  priorities: [],
  citySize: "any",
};
const fit = (p: Programme, d: ProfileDetails = details, a: WizardAnswers | null = answers) => assessProgramme(p, { answers: a, details: d, today });

describe("fit labels", () => {
  it("is strong only when everything known lines up", () => {
    const m = fit(programme());
    expect(m.concerns).toEqual([]);
    expect(m.missing).toEqual({ student: [], source: [] });
    expect(m.fit).toBe("strong_fit");
    expect(m.score).toBe(100);
  });

  it("needs information when the language level or a required subject is unknown", () => {
    expect(fit(programme(), { ...details, languages: [] }).fit).toBe("needs_information");
    expect(fit(programme(), { ...details, grades: [{ subject: "History", grade: 6 }] }).fit).toBe("needs_information");
  });

  it("treats a mandatory requirement as a gate whatever the score", () => {
    const m = fit(programme(), { ...details, averageGrade: 4 });
    expect(m.fit).toBe("not_currently_matching");
    expect(m.score).toBeGreaterThan(50);
  });

  it("never calls a programme without sourced data a strong fit", () => {
    for (const p of [
      programme({ record: undefined, tuitionEurPerYear: null, deadlines: [] }),
      programme({}, { requirements: [] }),
      programme({}, { requirements: [grade] }),
      programme({ tuitionEurPerYear: null }),
      programme({ deadlines: [] }),
      programme({}, { activeForIntake: null }),
      programme({}, { checkedAt: "2026-01-01" }),
    ]) {
      const m = fit(p);
      expect(m.fit).toBe("possible_fit");
      expect(m.missing.source.length).toBeGreaterThan(0);
    }
    for (const p of programmes.filter((x) => !x.record)) expect(["possible_fit", "needs_information"]).toContain(fit(p).fit);
  });

  it("flags deadlines under 30 days away or passed", () => {
    expect(fit(programme({ deadlines: [deadline("2027-01-21")] })).fit).toBe("deadline_risk");
    expect(fit(programme({ deadlines: [deadline("2027-01-22")] })).fit).toBe("strong_fit");
    expect(fit(programme({ deadlines: [deadline("2026-12-01")] })).deadline.state).toBe("passed");
    expect(deadlineInfo(programme({ deadlines: [] }), today).state).toBe("none");
  });

  it("puts an unmet requirement above deadline risk", () => {
    expect(fit(programme({ deadlines: [deadline("2026-12-30")] }), { ...details, averageGrade: 3 }).fit).toBe("not_currently_matching");
  });

  it("does not match a programme that isn't running", () => {
    expect(fit(programme({}, { activeForIntake: false })).fit).toBe("not_currently_matching");
  });

  it("does not assume the EU fee or rules for non-EU students", () => {
    const m = fit(programme(), { ...details, euCitizen: false });
    expect(m.tuition).toBeNull();
    expect(m.budgetFit).toBe("unknown");
    expect(m.fit).toBe("possible_fit");
  });

  it("scores only known dimensions", () => {
    expect(Object.values(matchWeights).reduce((a, b) => a + b, 0)).toBe(100);
    const m = fit(programme({ record: undefined, tuitionEurPerYear: null, deadlines: [] }));
    expect(m.breakdown.filter((d) => d.score === null).map((d) => d.dimension)).toEqual(["academic", "language", "budget", "deadline"]);
  });
});

describe("matchProgrammes", () => {
  it("keeps programmes with unknown tuition even on a tight budget", () => {
    const { matches, excluded } = matchProgrammes({ ...answers, fields: [], budgetEurPerYear: 3000, scholarship: "no" }, details, null, today);
    const unknown = matches.filter((m) => m.tuition === null);
    const expected = programmes.filter((p) => p.level === answers.level && p.tuitionEurPerYear === null && p.language.includes("English"));
    expect(unknown.length).toBeGreaterThan(0);
    expect(unknown.length).toBeLessThanOrEqual(expected.length);
    expect(matches.length + excluded.reduce((s, e) => s + e.count, 0)).toBe(programmes.length);
  });

  it("counts a shared gap once per programme", () => {
    const m = fit(programme(), { ...details, languages: [] });
    expect(commonGaps([m, m])[0].count).toBe(2);
  });
});

describe("requirement comparison", () => {
  const status = (r: RequirementRecord, d = details) => compareRequirement(r, d, d.averageGrade).status;

  it("labels each requirement on its own", () => {
    expect(status(grade)).toBe("appears_met");
    expect(status(grade, { ...details, averageGrade: 4.99 })).toBe("appears_not_met");
    expect(status(grade, { ...details, averageGrade: undefined })).toBe("unknown");
    expect(status(maths)).toBe("appears_met");
    expect(status(ielts, { ...details, languages: [{ id: "1", test: "ielts", score: 6, date: "" }] })).toBe("appears_not_met");
  });

  it("sends conditional, conflicting and non-comparable requirements to the university", () => {
    for (const r of [
      { ...grade, mandatory: "conditional" as const, condition: "If you have no Matura" },
      { ...grade, status: "conflicting" as const },
      req({ value: undefined }),
      req({ type: "interview" }),
      req({ type: "language", value: { languageTests: [{ test: "ielts", min: 6.5, components: "6.0" }] } }),
    ])
      expect(status(r)).toBe("requires_university_confirmation");
  });

  it("does not compare the two TOEFL scales", () => {
    const toefl = req({ type: "language", value: { languageTests: [{ test: "toefl", min: 90 }] } });
    expect(status(toefl, { ...details, languages: [{ id: "1", test: "toefl", score: 5, date: "" }] })).toBe("requires_university_confirmation");
  });

  it("keeps the source with every row and never says eligible", () => {
    const { rows, headline } = compareWithProfile(programme(), details);
    expect(rows.every((r) => r.source?.checkedAt === "2026-12-20")).toBe(true);
    expect(`${headline.title} ${headline.text}`).not.toMatch(/eligible|accepted|guarantee/i);
  });
});

describe("costs", () => {
  it("never counts unknown tuition as zero", () => {
    const missing = programmes.find((p) => p.tuitionEurPerYear === null);
    if (missing) {
      const e = estimate({ kind: "programme", id: missing.id }, true)!;
      expect([e.tuitionYear, firstYear(e), degree(e)]).toEqual([null, null, null]);
    }
    expect(tuitionText(programme({ record: undefined, tuitionEurPerYear: null }), english)).toBe("Not verified yet");
  });

  it("shows the currency code and period", () => {
    expect(money(2601)).toBe("EUR 2,601");
    expect(feeText({ ...record.fees[0], amount: 9535, currency: "GBP" }, english)).toBe("GBP 9,535 per year");
    expect(tuitionText(programme(), english)).toBe("EUR 2,601 per year");
  });
});

describe("income-based fees", () => {
  const fees = [{ ...record.fees[0], amount: 15000, isMaximum: true }];
  const capped = programme({ tuitionEurPerYear: 15000 }, { fees });

  it("never count against a programme", () => {
    const m = fit(capped, details, { ...answers, budgetEurPerYear: 16000, scholarship: "no" });
    expect(m.budgetFit).toBe("unknown");
    expect(m.concerns.join()).not.toMatch(/budget unless|little above/);
    expect(m.costCaveats.join()).toContain("depends on family income");
    expect(fit(capped, details, { ...answers, budgetEurPerYear: 80000 }).budgetFit).toBe("within");
  });

  it("are shown as a maximum", () => {
    expect(tuitionText(capped, english)).toBe("up to EUR 15,000 per year");
  });
});

// The sourced records themselves. A record may be corrected later, so most checks follow the record, not fixed values.
describe("real records", () => {
  const none: ProfileDetails = { grades: [], languages: [], tests: [], activities: [] };
  const withRecord = programmes.filter((p) => p.record);

  it("never give a strong fit, or an unmet requirement, to a student we know nothing about", () => {
    expect(withRecord.length).toBeGreaterThan(0);
    for (const p of withRecord) {
      const m = fit(p, none, null);
      expect(m.fit, p.id).not.toBe("strong_fit");
      if (p.record!.activeForIntake !== false) expect(m.fit, p.id).not.toBe("not_currently_matching");
      if (p.language !== "Bulgarian") expect(m.missing.student.length, p.id).toBeGreaterThan(0);
    }
  });

  it("treat a mandatory language rule as a gate, with or without scores", () => {
    for (const p of withRecord)
      for (const r of p.record!.requirements.filter((x) => x.type === "language" && x.mandatory === "required" && x.status === "sourced"))
        expect(compareRequirement(r, none, undefined, english, p.language).status, `${p.id} ${r.id}`).toBe("unknown");
    const german = req({ type: "language", summary: "You must prove German at level C1." });
    expect(compareRequirement(german, details, 5.5, english, "German").status).toBe("unknown");
    const goethe: ProfileDetails = { ...details, languages: [{ id: "g", test: "goethe", score: 5, date: "" }] };
    expect(compareRequirement(german, goethe, 5.5, english, "German").status).toBe("requires_university_confirmation");
    // Being Bulgarian doesn't answer a rule about English that only mentions the diploma.
    const diploma = req({ type: "language", summary: "A Bulgarian diploma proves your English if your English grade is at least 5.5 out of 6." });
    expect(compareRequirement(diploma, none, undefined, english, "English").status).toBe("unknown");
  });

  it("use the next round and name the later ones", () => {
    for (const p of withRecord) {
      const upcoming = p.deadlines.filter((d) => d.kind === "application" && d.date >= today).map((d) => d.date).sort();
      const info = deadlineInfo(p, today);
      if (upcoming.length) expect(info.deadline?.date, p.id).toBe(upcoming[0]);
      if (new Set(upcoming).size > 1) expect(info.text, p.id).toContain("Later rounds:");
    }
    expect(deadlineInfo(getProgramme("aubg-business")!, today).later).toHaveLength(2);
  });

  it("say a passed deadline has passed", () => {
    const oxford = fit(getProgramme("oxford-ppe")!, details, null);
    expect(oxford.deadline.state).toBe("passed");
    expect(oxford.fit).toBe("deadline_risk");
    expect(oxford.nextAction.external).toBe(true);
  });

  it("say when the fee year is missing or older, and when the language isn't confirmed", () => {
    for (const p of withRecord) {
      const fee = p.record!.fees.find((f) => f.kind === "tuition" && f.appliesToBulgarian && f.amount !== null);
      const text = tuitionText(p, english);
      if (!fee) expect(text, p.id).toBe("Not verified yet");
      else if (!fee.academicYear) expect(text, p.id).toContain("year not stated");
      else if (fee.academicYear !== p.record!.academicYear) expect(text, p.id).toContain(fee.academicYear);
      if (fee?.isMaximum) expect(text, p.id).toContain("up to");
      if (p.record!.teachingLanguages.length === 0) expect(teachingLanguage(p)).toContain("not confirmed");
    }
  });
});
