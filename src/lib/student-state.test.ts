import { describe, expect, it } from "vitest";
import { applyStatus, needsSubmissionConfirmation, statusLabel, upgradeStatus } from "@/lib/application-status";
import { completeState, type Application, type StudentState } from "@/lib/student-state";

const old = {
  profile: { name: "Ива", email: "iva@example.com", level: "bachelor", field: "Law", intake: "2027", countries: ["Netherlands"], plannedApplications: 5, help: "self" },
  packageId: "europe",
  extraSlots: 2,
  shortlist: ["kcl-law"],
  applications: [
    { programmeId: "kcl-law", status: "conditional-offer", documents: { "Motivation letter": true }, startedAt: "2026-09-20" },
    { programmeId: "gone-from-catalogue", status: "researching", documents: {}, startedAt: "2026-09-21" },
  ],
  tasks: { "kcl-law:route:register": true },
  documentStatus: { cv: "todo", transcript: "in-progress", passport: "ready" },
  letters: [{ id: "l", kind: "ucas", title: "T", programmeIds: [], body: "text", notes: {}, updatedAt: "", versions: [] }],
  offers: { "kcl-law": { conditions: [{ id: "c", text: "5.50", met: false }] } },
} as unknown as Partial<StudentState>;

describe("completeState", () => {
  const s = completeState(old);

  it("keeps everything an old document held", () => {
    for (const key of ["profile", "extraSlots", "shortlist", "tasks", "letters", "offers"] as const) expect(s[key]).toEqual(old[key]);
    expect(s.applications).toHaveLength(2);
    expect(s.applications[0]).toMatchObject({ status: "offer_received", outcome: "conditional", documents: { "Motivation letter": true }, startedAt: "2026-09-20" });
    expect(s.applications[1].status).toBe("considering");
  });

  it("moves old packages to one that covers at least as much", () => {
    expect(s.packageId).toBe("guided");
    const saved = [null, "bulgaria", "europe", "global", "plus", "guided", "constructor"];
    expect(saved.map((packageId) => completeState({ packageId } as never).packageId)).toEqual([null, "plus", "guided", "guided", "plus", "guided", null]);
  });

  it("upgrades document statuses and remembers what has no equivalent", () => {
    expect(s.documentStatus).toEqual({ cv: "needed", transcript: "needed", passport: "ready_to_upload" });
    expect(s.documentStatusBefore).toEqual({ transcript: "in-progress" });
  });

  it("changes nothing the second time, also after a round trip through JSON", () => {
    expect(completeState(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it("survives empty and partly null documents", () => {
    expect(completeState(null).applications).toEqual([]);
    expect(completeState({ tasks: null, documentStatus: null, applications: null } as never)).toEqual(completeState({}));
  });

  it("covers every old status", () => {
    const pairs = ["researching", "preparing", "ready", "submitted", "interview", "conditional-offer", "offer", "waitlisted", "rejected", "accepted", "declined"].map((v) => statusLabel(upgradeStatus(v)));
    expect(pairs).toEqual(["Considering", "Preparing", "Ready to submit", "Submitted", "Interview / selection", "Conditional offer", "Unconditional offer", "Waitlisted", "Not successful", "Accepted", "Declined"]);
    expect(upgradeStatus("constructor").status).toBe("considering");
  });
});

describe("applyStatus", () => {
  const app: Application = { programmeId: "kcl-law", status: "preparing", documents: {}, startedAt: "2026-09-20" };
  const at = "2026-12-23T10:00:00.000Z";

  it("ignores submitted and later statuses without the student's confirmation", () => {
    for (const next of ["submitted", "awaiting_decision", "offer_received", "rejected", "enrolled"] as const) {
      expect(needsSubmissionConfirmation(app, next)).toBe(true);
      expect(applyStatus(app, next, at)).toBe(app);
    }
  });

  it("records the confirmation, source and time", () => {
    const sent = applyStatus(app, "submitted", at, { submission: { submittedOn: "2026-12-20", reference: "A1" } });
    expect(sent.submission).toEqual({ submittedOn: "2026-12-20", reference: "A1", confirmedAt: at });
    expect(sent.statusHistory).toEqual([{ status: "submitted", at, source: "student" }]);
    const offer = applyStatus(sent, "offer_received", at, { outcome: "conditional" });
    expect(offer.outcome).toBe("conditional");
    expect(offer.statusHistory).toHaveLength(2);
    expect(applyStatus(offer, "preparing", at).submission).toBeUndefined();
  });

  it("drops a detail that doesn't belong to the status", () => {
    expect(applyStatus(app, "withdrawn", at, { outcome: "conditional" }).outcome).toBeUndefined();
  });
});
