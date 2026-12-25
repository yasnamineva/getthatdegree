import { describe, expect, it } from "vitest";
import { programmes } from "@/lib/catalog";
import { records } from "@/lib/records";
import { programmeIntakes, searchProgrammes } from "@/lib/server/catalogue-api";
import { patchRecord, recordContent } from "@/lib/server/record-schema";
import { reportInput, reportTicket, redactContacts } from "@/lib/server/reports";
import { assertApprovable, decisionInput } from "@/lib/server/review-rules";
import { isoDate, obj, pageParams, str } from "@/lib/server/validate";
import { evidence, date, record, TODAY } from "./fixtures";

const params = (q: string) => new URLSearchParams(q);

describe("validators", () => {
  it("refuse unknown fields, impossible dates and prototype keys", () => {
    const v = obj({ a: str({ max: 3 }) });
    expect(v({ a: " ok " }, "")).toEqual({ a: "ok" });
    expect(() => v({ a: "ok", role: "admin" }, "")).toThrow(/role/);
    expect(() => v(JSON.parse('{"a":"ok","__proto__":{}}'), "")).toThrow();
    expect(() => v({ a: "long" }, "")).toThrow(/3 characters/);
    expect(() => isoDate("2027-02-30", "d")).toThrow();
  });

  it("limit page size", () => {
    expect(pageParams(params(""))).toEqual({ limit: 20, offset: 0 });
    for (const q of ["limit=0", "limit=101", "limit=x", "cursor=-1"]) expect(() => pageParams(params(q))).toThrow();
  });
});

describe("record input", () => {
  const content = (over = {}) => {
    const { status, ...rest } = record(over);
    void status;
    return rest;
  };

  it("accepts every published record", () => {
    for (const r of records) {
      const rest: Record<string, unknown> = { ...r };
      delete rest.status;
      delete rest.review;
      expect(() => recordContent(rest, ""), r.programmeId).not.toThrow();
    }
  });

  it("never lets an editor set the status or review", () => {
    expect(() => recordContent(record({ status: "verified" }), "")).toThrow(/review workflow/);
    expect(() => patchRecord(record(), { status: "verified" })).toThrow(/review workflow/);
    expect(() => patchRecord(record(), { review: { decision: "approved", reviewedAt: TODAY } })).toThrow(/review workflow/);
    expect(() => patchRecord(record(), { programmeId: "other" })).toThrow();
    expect(recordContent(content(), "").status).toBe("needs_review");
  });

  it("replaces whole fields in a patch and validates the result", () => {
    expect(patchRecord(record({ status: "verified", review: { decision: "approved", reviewedAt: TODAY } }), { award: "BA" })).toEqual({ ...record(), award: "BA" });
    expect(() => patchRecord(record(), { programmeUrl: "http://plain.example" })).toThrow(/https/);
  });
});

describe("review rules", () => {
  it("need a real reason", () => {
    expect(() => decisionInput({ decision: "approve", reason: "ok" }, "")).toThrow(/10 characters/);
    expect(() => decisionInput({ decision: "publish", reason: "long enough reason" }, "")).toThrow();
  });

  it("block approval of unsupported or old records", () => {
    expect(() => assertApprovable(record(), TODAY)).not.toThrow();
    expect(() => assertApprovable(record({ dates: [date({ evidence: [] })] }), TODAY)).toThrow(/no source/);
    expect(() => assertApprovable(record({ dates: [date({ evidence: [evidence({ tier: 3 })] })] }), TODAY)).toThrow(/official/);
    expect(() => assertApprovable(record({ checkedAt: "2026-06-01" }), TODAY)).toThrow(/too long ago/);
  });
});

describe("error reports", () => {
  it("become a review ticket without contact details", () => {
    const ticket = reportTicket(reportInput({ programmeId: programmes[0].id, field: "dates", message: "Wrong! Mail ani@example.com or +359 888 123 456. Real date 15-01-2027, fee 2771 EUR" }, ""));
    expect(ticket.severity).toBe("high");
    expect(ticket.evidence[0].finding).toBe("Wrong! Mail [email removed] or [number removed]. Real date 15-01-2027, fee 2771 EUR");
    expect(redactContacts("0888 123 456")).toBe("[number removed]");
  });

  it("are limited in length and to real programmes", () => {
    expect(() => reportInput({ programmeId: "x", field: "f", message: "x".repeat(1001) }, "")).toThrow();
    expect(() => reportTicket({ programmeId: "not-a-programme", field: "f", message: "hello" })).toThrow();
  });
});

describe("programme search", () => {
  it("pages through everything exactly once", () => {
    const seen: string[] = [];
    let cursor: string | null = "0";
    while (cursor !== null) {
      const { data, page } = searchProgrammes(params(`limit=7&cursor=${cursor}`), TODAY);
      seen.push(...data.map((p) => p.id));
      cursor = page.nextCursor;
    }
    expect(seen).toEqual(programmes.map((p) => p.id));
  });

  it("filters, and keeps programmes without a record visible as unverified", () => {
    const dutch = searchProgrammes(params("country=netherlands&limit=100"), TODAY).data;
    expect(dutch.length).toBeGreaterThan(0);
    expect(dutch.every((p) => p.university.country === "Netherlands")).toBe(true);
    for (const p of searchProgrammes(params("hasRecord=false&limit=100"), TODAY).data) expect([p.tuitionEurPerYear, p.nextConfirmedDeadline, p.status]).toEqual([null, null, "unverified"]);
    expect(() => searchProgrammes(params("level=phd"), TODAY)).toThrow();
    expect(() => programmeIntakes("nope", TODAY)).toThrow();
  });
});
