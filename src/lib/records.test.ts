import { describe, expect, it } from "vitest";
import { programmes } from "@/lib/catalog";
import { checkRecords } from "@/lib/record-quality";
import { records } from "@/lib/records";

describe("programme records", () => {
  it("have no blocking quality issue", () => {
    const errors = checkRecords(records, new Set(programmes.map((p) => p.id))).filter((i) => i.severity === "error");
    expect(errors.map((e) => `${e.programmeId} ${e.field}: ${e.message}`)).toEqual([]);
  });

  it("are the only source of fees, dates and requirements", () => {
    for (const p of programmes.filter((x) => !x.record)) {
      expect(p.tuitionEurPerYear).toBeNull();
      expect(p.deadlines).toEqual([]);
      expect(p.requirements).toEqual([]);
      expect(p.entry).toBeUndefined();
      expect(p.status).toBe("unverified");
    }
  });
});
