import { describe, expect, it } from "vitest";
import bg from "@/i18n/bg";
import { getUniversity, programmes } from "@/lib/catalog";
import { addOns, exclusions, getPackage, packages, upgradePrice } from "@/lib/packages";
import { emptyState, type Application, type StudentState } from "@/lib/student-state";
import { canStartApplication, countriesAbroad } from "@/lib/student-store";

const inCountry = (country: string) => programmes.filter((p) => getUniversity(p.universityId).country === country).map((p) => p.id);
const [nl1, nl2] = inCountry("Netherlands");
const [de] = inCountry("Germany");
const bulgarian = inCountry("Bulgaria");

const state = (ids: string[], patch: Partial<StudentState> = {}, status: Application["status"] = "preparing"): StudentState => ({
  ...emptyState,
  applications: ids.map((programmeId) => ({ programmeId, status, documents: {}, startedAt: "2026-12-24" })),
  ...patch,
});

describe("packages", () => {
  it("treats no package as Free", () => {
    expect(getPackage(null).id).toBe("free");
    expect(getPackage(null).price).toBe(0);
  });

  it("charges the difference for an upgrade and never a negative price", () => {
    expect(upgradePrice(getPackage("plus"), getPackage("guided"))).toBe(150);
    expect(upgradePrice(getPackage("guided"), getPackage("plus"))).toBe(0);
  });

  it("has Bulgarian for all package text", () => {
    const text = [...packages.flatMap((p) => [p.name, p.scope, p.tagline, ...p.features]), ...addOns.map((a) => a.name), ...exclusions];
    expect(text.filter((key) => !(key in bg))).toEqual([]);
  });
});

describe("canStartApplication", () => {
  it("lets Free start any number of Bulgarian programmes, also next to a country abroad", () => {
    expect(canStartApplication(state([nl1, ...bulgarian.slice(1, 20)]), bulgarian[0]).ok).toBe(true);
  });

  it("lets Free use one country abroad without a limit inside it", () => {
    expect(canStartApplication(state(bulgarian.slice(0, 3)), nl1).ok).toBe(true);
    expect(canStartApplication(state([nl1]), nl2).ok).toBe(true);
  });

  it("explains why Free can't start in a second country, in Bulgarian too", () => {
    const check = canStartApplication(state([nl1]), de);
    expect(check.ok).toBe(false);
    if (!check.ok) {
      expect(check.reason).toContain("Plus");
      expect(check.reason in bg).toBe(true);
    }
  });

  it("frees the country when the application is withdrawn or rejected", () => {
    for (const status of ["withdrawn", "rejected"] as const) expect(canStartApplication(state([nl1], {}, status), de).ok).toBe(true);
    expect(countriesAbroad(state([nl1], {}, "enrolled"))).toEqual(["Netherlands"]);
  });

  it("lets Plus and Guided start anywhere", () => {
    for (const packageId of ["plus", "guided"] as const) expect(canStartApplication(state([nl1], { packageId }), de).ok).toBe(true);
  });

  it("ignores programmes that left the catalogue and refuses to start one twice", () => {
    expect(canStartApplication(state(["gone-from-catalogue"]), de).ok).toBe(true);
    expect(canStartApplication(state([de]), de).ok).toBe(false);
  });
});
