import { describe, expect, it } from "vitest";
import { programmes } from "@/lib/catalog";
import { tuitionFee } from "@/lib/records";
import { scoreOffers } from "./offers";
import { completeState } from "./student-state";

const offerOn = (ids: string[]) =>
  scoreOffers(completeState({ applications: ids.map((programmeId) => ({ programmeId, status: "offer_received" as const, documents: {}, startedAt: "2026-12-01" })) }));

describe("offer costs", () => {
  const ceiling = programmes.filter((p) => tuitionFee(p.record)?.isMaximum && p.tuitionEurPerYear !== null);
  const exact = programmes.find((p) => p.tuitionEurPerYear !== null && !tuitionFee(p.record)?.isMaximum)!;
  const unknown = programmes.find((p) => p.tuitionEurPerYear === null)!;

  it("shows an income-based fee as a maximum and doesn't score it", () => {
    expect(ceiling.length).toBeGreaterThan(0);
    const rows = offerOn([ceiling[0].id, exact.id]);
    expect(rows.find((r) => r.application.programmeId === ceiling[0].id)).toMatchObject({ costIsMaximum: true, netCost: expect.any(Number), parts: { cost: null } });
    expect(rows.find((r) => r.application.programmeId === exact.id)).toMatchObject({ costIsMaximum: false, parts: { cost: 1 } });
  });

  it("never treats an unknown fee as cheap", () => {
    expect(offerOn([unknown.id, exact.id]).find((r) => r.application.programmeId === unknown.id)).toMatchObject({ netCost: null, parts: { cost: null } });
  });
});
