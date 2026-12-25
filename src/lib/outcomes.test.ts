import { describe, expect, it, vi } from "vitest";
import { programmes } from "@/lib/catalog";
import {
  asksForScore,
  awaitingResult,
  decisionFor,
  expectedDecisionBy,
  intakeStart,
  isSharing,
  OUTCOME_CONSENT_VERSION,
  roundScore,
  shareOutcomes,
  sharedOutcomes,
  sharingAccess,
  statusFor,
  toShared,
  withdrawOutcomes,
  type OutcomeReport,
} from "@/lib/outcomes";
import { completeState, type Application } from "@/lib/student-state";

const inBulgaria = programmes.find(asksForScore)!;
const abroad = programmes.find((p) => !asksForScore(p))!;
const report = (over: Partial<OutcomeReport> = {}): OutcomeReport => ({ decision: "offer", decidedMonth: "2027-07", intake: "September 2027", reportedAt: "2027-07-20T10:00:00Z", ...over });
const application = (over: Partial<Application> = {}): Application => ({ programmeId: inBulgaria.id, status: "submitted", documents: {}, startedAt: "2027-01-01", intake: "September 2027", ...over });

describe("what leaves the student's data", () => {
  const state = completeState({
    profile: { name: "Maria Petrova", email: "maria@example.com", level: "bachelor", field: "", intake: "", countries: [], plannedApplications: 1, help: "self" },
    details: { grades: [], languages: [], tests: [], activities: [], birthDate: "2008-03-04", school: "First School", city: "Plovdiv", averageGrade: 5.27, schoolType: "vocational" },
    applications: [application({ submission: { submittedOn: "2027-06-01", reference: "REF-1", confirmedAt: "" } })],
    outcomeReports: { [inBulgaria.id]: report({ score: 31.64, enrolled: true }) },
  });

  it("is only the listed fields, in bands and rounded", () => {
    expect(sharedOutcomes(state)).toEqual([
      { programmeId: inBulgaria.id, intakeYear: 2027, decision: "offer", decidedMonth: "2027-07", gradeBand: "very good", diplomaType: "bulgarian", score: 32 },
    ]);
    expect(JSON.stringify(sharedOutcomes(state))).not.toMatch(/Maria|example|Plovdiv|School|2008|5\.27|31\.64|REF|enrolled|vocational/);
  });

  it("leaves unknown values empty instead of guessing", () => {
    expect(toShared(inBulgaria.id, report({ decidedMonth: undefined }), completeState({}))).toMatchObject({ decidedMonth: null, gradeBand: null, diplomaType: null, score: null });
  });

  it("drops scores abroad, months without a decision and unknown programmes", () => {
    expect(toShared(abroad.id, report({ score: 30 }), state)?.score).toBeNull();
    expect(toShared(inBulgaria.id, report({ decision: "no_reply" }), state)?.decidedMonth).toBeNull();
    expect(toShared("no-such-programme", report(), state)).toBeNull();
  });

  it("rounds large scores to tens", () => expect([31.4, 0.2, 100, 487.6].map(roundScore)).toEqual([31, 1, 100, 490]));
});

describe("consent", () => {
  it("is off until given, and again when the text changes", () => {
    expect(completeState({}).outcomeConsent).toBeNull();
    expect(isSharing(null)).toBe(false);
    expect(isSharing({ share: false, version: OUTCOME_CONSENT_VERSION, at: "" })).toBe(false);
    expect(isSharing({ share: true, version: "older", at: "" })).toBe(false);
    expect(isSharing({ share: true, version: OUTCOME_CONSENT_VERSION, at: "" })).toBe(true);
  });

  it("is only offered to students whose account may store data", () => {
    const base = { configured: true, user: {}, profile: { role: "student", birth_date: "2008-01-01" }, consent: "not-needed" };
    expect(sharingAccess(base)).toBe("ok");
    expect(sharingAccess({ ...base, consent: "granted" })).toBe("ok");
    expect(sharingAccess({ ...base, configured: false })).toBe("browser_only");
    expect(sharingAccess({ ...base, user: null })).toBe("signed_out");
    for (const over of [{ consent: "needed" }, { consent: "pending" }, { profile: null }, { profile: { role: "student", birth_date: null } }, { profile: { role: "parent", birth_date: "1980-01-01" } }])
      expect(sharingAccess({ ...base, ...over })).toBe("blocked");
  });
});

describe("statuses and decisions", () => {
  it("agree with each other", () => {
    expect(decisionFor({ status: "submitted" })).toBeNull();
    expect(decisionFor({ status: "offer_received", outcome: "conditional" })).toBe("conditional_offer");
    expect(decisionFor({ status: "withdrawn", outcome: "declined" })).toBe("offer");
    for (const decision of ["offer", "conditional_offer", "waitlisted", "rejected", "withdrawn"] as const)
      expect(decisionFor(statusFor({ decision }, { status: "submitted" })!)).toBe(decision);
  });

  it("leave a matching status alone", () => {
    expect(statusFor({ decision: "offer" }, { status: "offer_received", outcome: "accepted" })).toBeNull();
    expect(statusFor({ decision: "no_reply" }, { status: "submitted" })).toBeNull();
    expect(statusFor({ decision: "offer", enrolled: true }, { status: "offer_received" })).toEqual({ status: "enrolled" });
  });
});

describe("the reminder", () => {
  it("reads the start of studies from the intake", () => {
    expect(["September 2027", "2027 entry", "Winter semester 2027/28", "Semester 1, February 2028", "soon"].map(intakeStart)).toEqual(["2027-09-01", "2027-10-01", "2027-10-01", "2028-02-01", null]);
  });

  it("asks only about sent applications past their time without a result", () => {
    const by = expectedDecisionBy(inBulgaria, "September 2026")!;
    expect(by).toBe("2026-09-01");
    const waiting = (over: Partial<Application>, reports = {}) => awaitingResult(completeState({ applications: [application({ intake: "September 2026", ...over })], outcomeReports: reports }), "2026-12-24").length;
    expect(waiting({})).toBe(1);
    expect(waiting({ status: "awaiting_decision" })).toBe(1);
    expect(waiting({ intake: "September 2027" })).toBe(0);
    expect(waiting({ status: "preparing" })).toBe(0);
    expect(waiting({ status: "rejected" })).toBe(0);
    expect(waiting({}, { [inBulgaria.id]: report({ decision: "no_reply" }) })).toBe(0);
  });
});

describe("talking to the server", () => {
  const answer = (status: number, body: unknown) => vi.fn(async () => Response.json(body, { status })) as unknown as typeof fetch;

  it("counts as shared or withdrawn only when the server says so", async () => {
    expect(await shareOutcomes([], answer(200, { data: [] }))).toEqual({ ok: true, data: [] });
    expect(await withdrawOutcomes(answer(503, { error: { code: "not_configured" } }))).toEqual({ ok: false, code: "not_configured" });
    expect(await withdrawOutcomes(answer(200, "<html>"))).toEqual({ ok: false, code: "failed" });
    expect(await withdrawOutcomes((async () => { throw new Error("offline"); }) as unknown as typeof fetch)).toEqual({ ok: false, code: "failed" });
  });
});
