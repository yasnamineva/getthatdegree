import { describe, expect, it, vi } from "vitest";
import { programmes } from "@/lib/catalog";
import { asksForScore, OUTCOME_CONSENT_VERSION, type SharedOutcome } from "@/lib/outcomes";
import { readFigures, saveShared, sharedInput } from "@/lib/server/outcomes";

const today = "2027-07-20";
const inBulgaria = programmes.find(asksForScore)!.id;
const abroad = programmes.find((p) => !asksForScore(p))!.id;
const outcome = (over: Partial<SharedOutcome> = {}): SharedOutcome => ({ programmeId: inBulgaria, intakeYear: 2027, decision: "offer", decidedMonth: "2027-07", gradeBand: "good", diplomaType: "bulgarian", score: 31, ...over });
const body = (outcomes: unknown[], consentVersion = OUTCOME_CONSENT_VERSION) => ({ consentVersion, outcomes });

describe("sharing results", () => {
  const echo = () => vi.fn(async (_: string, args: { p_rows: unknown[] }) => ({ data: args.p_rows, error: null }));
  const save = (b: unknown, rpc: unknown = echo()) => saveShared(sharedInput(b, ""), { today, db: { rpc } as never });

  it("sends the first of the month and returns what was stored", async () => {
    const rpc = echo();
    expect(await save(body([outcome()]), rpc)).toEqual([outcome()]);
    expect(rpc.mock.calls[0][1].p_rows[0]).toMatchObject({ decided_month: "2027-07-01" });
  });

  it("refuses fields that were never agreed to", () => {
    for (const extra of [{ name: "Maria" }, { enrolled: true }, { note: "free text" }, { averageGrade: 5.27 }]) expect(() => sharedInput(body([{ ...outcome(), ...extra }]), "")).toThrow(/known field/);
    expect(() => sharedInput({ outcomes: [] }, "")).toThrow(/consentVersion/);
    expect(() => sharedInput(body([outcome({ score: 31.5 })]), "")).toThrow(/whole number/);
    expect(() => sharedInput(body([outcome({ decidedMonth: "2027-07-14" })]), "")).toThrow(/format/);
  });

  it.each([
    ["an old consent text", body([outcome()], "older"), "conflict"],
    ["an unknown programme", body([outcome({ programmeId: "nope" })]), "not_found"],
    ["the same programme twice", body([outcome(), outcome()]), "invalid"],
    ["a future month", body([outcome({ decidedMonth: "2027-08" })]), "invalid"],
    ["a score abroad", body([outcome({ programmeId: abroad })]), "invalid"],
    ["a large score that isn't rounded", body([outcome({ score: 487 })]), "invalid"],
  ])("refuses %s before it reaches the database", async (_, b, code) => {
    const rpc = echo();
    await expect(save(b, rpc)).rejects.toMatchObject({ code });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("passes on the database's refusal for under-14s without a parent", async () => {
    await expect(save(body([outcome()]), async () => ({ data: null, error: { code: "P0001", message: "consent_required" } }))).rejects.toMatchObject({ code: "consent_required" });
  });
});

describe("figures", () => {
  const read = (data: unknown, error: unknown = null) => readFigures({ rpc: async () => ({ data, error }) } as never, inBulgaria);

  it("are empty without a database, without a release and below the threshold", async () => {
    expect(await readFigures(null, inBulgaria)).toBeNull();
    expect(await read([])).toBeNull();
    expect(await read([{ intake_year: 2027, students: 45, offers: 40, not_admitted: 5 }])).toBeNull();
    expect(await read(null, { code: "PGRST202" })).toBe("unavailable");
  });

  it("come from the newest release", async () => {
    expect(await read([{ intake_year: 2027, students: 25, offers: 10, not_admitted: 15 }])).toEqual({ intakeYear: 2027, students: 25, offers: 10, notAdmitted: 15 });
  });
});
