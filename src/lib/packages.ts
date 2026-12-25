import type { Package, PackageId, PaidPackageId } from "@/lib/types";

// Prices are test hypotheses from the pricing strategy, not validated.
// Only list features that exist. Adviser services need advisers to deliver them.
export const packages: Package[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    consultations: 0,
    scope: "Bulgaria and one other country at a time",
    tagline: "Find your universities and plan the applications.",
    features: [
      "Search, matching and side-by-side comparison",
      "Admission score calculator for Bulgarian universities",
      "Budget, shortlist and deadline calendar",
      "Full application plans with document checklists",
      "As many Bulgarian programmes as you like",
      "As many programmes as you like in one country abroad at a time",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    price: 49,
    consultations: 1,
    scope: "Bulgaria and any number of other countries",
    tagline: "For applying in several countries in the same year.",
    features: ["Everything in Free", "Application plans in every country we cover, all at once", "1 adviser consultation (30 minutes)"],
  },
  {
    id: "guided",
    name: "Guided",
    price: 199,
    consultations: 3,
    scope: "Bulgaria and any number of other countries",
    tagline: "For families who want a person to check the important steps.",
    features: [
      "Everything in Plus",
      "3 adviser consultations in total (30 minutes each)",
      "Your shortlist checked by an adviser",
      "One motivation letter reviewed",
      "One full application reviewed before you send it",
    ],
  },
];

export const addOns = [
  { name: "Extra 30-minute adviser consultation", price: "€25–€35" },
  { name: "Shortlist check by an adviser", price: "€39" },
  { name: "Motivation-letter review", price: "€39" },
  { name: "Full application review", price: "€49" },
];

export const exclusions = [
  "University application fees",
  "Exam and testing fees",
  "Official translations",
  "Legalisation, apostilles and certification",
  "Courier services",
  "Visa and immigration fees",
  "Accommodation and tuition deposits",
  "Third-party service charges",
];

/** No package means Free. */
export function getPackage(id: PackageId | null | undefined): Package {
  return packages.find((p) => p.id === id) ?? packages[0];
}

/** Packages saved before December 2026, matched so that nobody loses anything. */
const oldPackages: Record<string, PaidPackageId> = { bulgaria: "plus", europe: "guided", global: "guided" };

export function upgradePackageId(saved: string | null | undefined): PaidPackageId | null {
  if (saved === "plus" || saved === "guided") return saved;
  return saved && Object.hasOwn(oldPackages, saved) ? oldPackages[saved] : null;
}

/** Upgrades charge only the price difference. */
export function upgradePrice(from: Package, to: Package) {
  return Math.max(0, to.price - from.price);
}
