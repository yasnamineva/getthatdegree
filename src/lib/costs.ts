// Student cost estimates for the budget calculator (M10) and matching (M4).
// All figures are rough monthly EUR estimates for a single student living
// frugally (shared/student housing), rounded and compiled from official
// study-in and university cost-of-living pages. They are NOT verified
// quotes: status is "needs-review" until each source is checked.

import { countryInfo } from "@/lib/country-info";
import type { VerificationStatus } from "@/lib/types";

export type CostBreakdown = { rent: number; food: number; transport: number; other: number };

export type CityCost = CostBreakdown & { city: string; country: string; source: string };

export const costsMeta = { lastVerified: "2026-10-30", status: "needs-review" as VerificationStatus };

const sources = {
  bulgaria: "https://www.studyinbulgaria.bg",
  netherlands: "https://www.studyinnl.org/plan-your-stay/living-costs",
  germany: "https://www.daad.de/en/study-and-research-in-germany/plan-your-studies/costs-of-education-and-living/",
  austria: "https://studyinaustria.at/en/plan-your-stay/costs-of-living",
  denmark: "https://studyindenmark.dk/live-in-denmark/cost-of-living",
  uk: "https://www.ucas.com/money-and-student-life/money/budgeting",
  ireland: "https://www.educationinireland.com/en/how-much-will-it-cost-/",
  italy: "https://www.studyinitaly.esteri.it",
  spain: "https://www.studyinspain.info",
  france: "https://www.campusfrance.org/en/cost-living-France",
  belgium: "https://www.studyinflanders.be",
  sweden: "https://studyinsweden.se/plan-your-stay/cost-of-living/",
  finland: "https://www.studyinfinland.fi/living-in-finland/cost-of-living",
  czech: "https://www.studyin.cz",
  switzerland: "https://www.studyinswitzerland.plus",
  us: "https://educationusa.state.gov/your-5-step-path-to-us-study/finance-your-studies",
  canada: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/financial-support.html",
  australia: "https://www.studyaustralia.gov.au/en/plan-your-move/how-much-does-it-cost-to-study-and-live-in-australia",
};

function c(city: string, country: string, rent: number, food: number, transport: number, other: number, source: string): CityCost {
  return { city, country, rent, food, transport, other, source };
}

export const cityCosts: CityCost[] = [
  // Bulgaria
  c("Sofia", "Bulgaria", 400, 250, 25, 120, sources.bulgaria),
  c("Plovdiv", "Bulgaria", 300, 220, 20, 100, sources.bulgaria),
  c("Varna", "Bulgaria", 320, 220, 20, 100, sources.bulgaria),
  c("Blagoevgrad", "Bulgaria", 250, 200, 15, 90, sources.bulgaria),
  // Netherlands
  c("Amsterdam", "Netherlands", 950, 300, 60, 200, sources.netherlands),
  c("Delft", "Netherlands", 750, 280, 50, 180, sources.netherlands),
  c("Rotterdam", "Netherlands", 750, 280, 60, 180, sources.netherlands),
  c("The Hague", "Netherlands", 750, 280, 60, 180, sources.netherlands),
  c("Leiden", "Netherlands", 750, 280, 50, 180, sources.netherlands),
  c("Utrecht", "Netherlands", 800, 280, 50, 180, sources.netherlands),
  c("Groningen", "Netherlands", 550, 270, 30, 160, sources.netherlands),
  c("Maastricht", "Netherlands", 600, 270, 30, 160, sources.netherlands),
  c("Eindhoven", "Netherlands", 650, 270, 40, 160, sources.netherlands),
  // Germany
  c("Munich", "Germany", 750, 280, 60, 170, sources.germany),
  c("Berlin", "Germany", 650, 270, 60, 160, sources.germany),
  c("Aachen", "Germany", 450, 260, 0, 140, sources.germany),
  c("Bremen", "Germany", 430, 260, 0, 140, sources.germany),
  c("Mannheim", "Germany", 500, 260, 0, 140, sources.germany),
  c("Heidelberg", "Germany", 520, 260, 0, 140, sources.germany),
  // Austria
  c("Vienna", "Austria", 550, 280, 30, 160, sources.austria),
  // Denmark
  c("Copenhagen", "Denmark", 750, 350, 50, 200, sources.denmark),
  c("Lyngby", "Denmark", 700, 350, 60, 200, sources.denmark),
  c("Aarhus", "Denmark", 550, 330, 40, 180, sources.denmark),
  // United Kingdom
  c("London", "United Kingdom", 1200, 350, 120, 250, sources.uk),
  c("Oxford", "United Kingdom", 900, 330, 50, 220, sources.uk),
  c("Cambridge", "United Kingdom", 900, 330, 50, 220, sources.uk),
  c("Edinburgh", "United Kingdom", 850, 320, 60, 200, sources.uk),
  c("Glasgow", "United Kingdom", 700, 300, 60, 180, sources.uk),
  c("Manchester", "United Kingdom", 750, 300, 60, 190, sources.uk),
  // Ireland
  c("Dublin", "Ireland", 1000, 330, 80, 220, sources.ireland),
  // Italy
  c("Milan", "Italy", 750, 300, 40, 180, sources.italy),
  c("Bologna", "Italy", 550, 280, 30, 160, sources.italy),
  // Spain
  c("Madrid", "Spain", 650, 280, 20, 170, sources.spain),
  c("Barcelona", "Spain", 700, 290, 25, 180, sources.spain),
  // France
  c("Paris", "France", 850, 320, 45, 200, sources.france),
  // Belgium
  c("Leuven", "Belgium", 500, 280, 20, 160, sources.belgium),
  // Sweden
  c("Stockholm", "Sweden", 650, 300, 60, 180, sources.sweden),
  c("Lund", "Sweden", 500, 280, 30, 160, sources.sweden),
  // Finland
  c("Helsinki", "Finland", 600, 300, 40, 170, sources.finland),
  c("Espoo", "Finland", 550, 300, 40, 160, sources.finland),
  // Czech Republic
  c("Prague", "Czech Republic", 500, 250, 15, 140, sources.czech),
  // Switzerland
  c("Zurich", "Switzerland", 1000, 450, 70, 300, sources.switzerland),
  c("Lausanne", "Switzerland", 900, 450, 60, 280, sources.switzerland),
  // United States
  c("New York", "United States", 1600, 450, 130, 300, sources.us),
  c("Boston", "United States", 1400, 450, 90, 280, sources.us),
  c("Ann Arbor", "United States", 1000, 400, 30, 250, sources.us),
  // Canada
  c("Toronto", "Canada", 1000, 350, 100, 220, sources.canada),
  c("Vancouver", "Canada", 1050, 350, 100, 220, sources.canada),
  c("Montreal", "Canada", 750, 330, 60, 200, sources.canada),
  // Australia
  c("Melbourne", "Australia", 950, 380, 100, 230, sources.australia),
  c("Sydney", "Australia", 1100, 390, 110, 240, sources.australia),
];

/** Country-level fallbacks for cities not listed above. */
export const countryCosts: Record<string, CostBreakdown & { source: string }> = {
  Bulgaria: { rent: 320, food: 220, transport: 20, other: 100, source: sources.bulgaria },
  Netherlands: { rent: 700, food: 280, transport: 45, other: 170, source: sources.netherlands },
  Germany: { rent: 500, food: 260, transport: 30, other: 150, source: sources.germany },
  Austria: { rent: 500, food: 270, transport: 30, other: 150, source: sources.austria },
  Denmark: { rent: 600, food: 330, transport: 45, other: 180, source: sources.denmark },
  "United Kingdom": { rent: 750, food: 300, transport: 60, other: 190, source: sources.uk },
  Ireland: { rent: 800, food: 310, transport: 70, other: 200, source: sources.ireland },
  Italy: { rent: 550, food: 280, transport: 30, other: 160, source: sources.italy },
  Spain: { rent: 550, food: 270, transport: 25, other: 160, source: sources.spain },
  France: { rent: 550, food: 280, transport: 30, other: 170, source: sources.france },
  Belgium: { rent: 550, food: 280, transport: 25, other: 160, source: sources.belgium },
  Sweden: { rent: 550, food: 290, transport: 45, other: 170, source: sources.sweden },
  Finland: { rent: 500, food: 290, transport: 35, other: 160, source: sources.finland },
  "Czech Republic": { rent: 400, food: 230, transport: 15, other: 130, source: sources.czech },
  Switzerland: { rent: 900, food: 430, transport: 60, other: 280, source: sources.switzerland },
  "United States": { rent: 1100, food: 420, transport: 70, other: 270, source: sources.us },
  Canada: { rent: 900, food: 340, transport: 80, other: 210, source: sources.canada },
  Australia: { rent: 950, food: 380, transport: 100, other: 230, source: sources.australia },
  ...Object.fromEntries(countryInfo.map((c) => [c.facts.name, c.costs])),
};

/** Generic fallback when neither city nor country is known. */
const defaultCost: CostBreakdown = { rent: 700, food: 300, transport: 50, other: 180 };

const total = (b: CostBreakdown) => b.rent + b.food + b.transport + b.other;

export function livingCost(
  city: string,
  country: string,
): { monthly: number; breakdown: Record<string, number>; source: string; isFallback: boolean } {
  const match = cityCosts.find((x) => x.city === city && x.country === country);
  if (match) {
    const { rent, food, transport, other } = match;
    return { monthly: total(match), breakdown: { rent, food, transport, other }, source: match.source, isFallback: false };
  }
  const fallback = countryCosts[country];
  const b = fallback ?? defaultCost;
  return {
    monthly: total(b),
    breakdown: { rent: b.rent, food: b.food, transport: b.transport, other: b.other },
    source: fallback?.source ?? "",
    isFallback: true,
  };
}

/** Months of living costs per academic year used by the calculator. */
export const MONTHS_PER_YEAR = 12;

// ---------------------------------------------------------------------------
// One-off costs, per destination country (EUR, ballpark).

export type OneOffCost = { label: string; amount: number; note?: string };

const nonEuVisa: Record<string, OneOffCost[]> = {
  "United Kingdom": [
    { label: "Student visa application", amount: 600, note: "Applies to EU citizens since 2021" },
    { label: "Immigration Health Surcharge (per year)", amount: 900, note: "Paid upfront for the whole course" },
  ],
  "United States": [
    { label: "F-1 visa fee", amount: 170 },
    { label: "SEVIS I-901 fee", amount: 330 },
    { label: "Health insurance (per year, often mandatory)", amount: 2500 },
  ],
  Canada: [
    { label: "Study permit fee", amount: 100 },
    { label: "Biometrics", amount: 60 },
    { label: "Health insurance (per year)", amount: 600 },
  ],
  Australia: [
    { label: "Student visa (subclass 500)", amount: 1000 },
    { label: "Overseas Student Health Cover (per year)", amount: 450 },
  ],
  Switzerland: [{ label: "Residence permit and mandatory health insurance setup", amount: 300, note: "Swiss health insurance is mandatory; monthly premium included in 'other'" }],
};

const flightsFromSofia: Record<string, number> = {
  Bulgaria: 0,
  "United States": 900,
  Canada: 900,
  Australia: 1400,
  ...Object.fromEntries(countryInfo.map((c) => [c.facts.name, c.flight])),
};

export function oneOffCosts(country: string): OneOffCost[] {
  const flight = flightsFromSofia[country] ?? 200;
  const list: OneOffCost[] = [];
  if (flight > 0) list.push({ label: "Flights from Sofia (one return trip)", amount: flight });
  if (country !== "Bulgaria") list.push({ label: "Housing deposit (typically 1–2 months' rent)", amount: Math.round((countryCosts[country]?.rent ?? 700) * 1.5) });
  list.push(...(nonEuVisa[country] ?? []));
  return list;
}

// ---------------------------------------------------------------------------
// Typical application and test fees (EUR, approximate).

export type Fee = { id: string; label: string; amount: number; note: string; url: string };

export const applicationFees: Fee[] = [
  { id: "ielts", label: "IELTS Academic (Bulgaria)", amount: 260, note: "Approximate; set by British Council / IDP in BGN", url: "https://www.britishcouncil.bg/en/exam/ielts" },
  { id: "toefl", label: "TOEFL iBT", amount: 230, note: "Set in USD", url: "https://www.ets.org/toefl" },
  { id: "ucas", label: "UCAS application (up to 5 choices)", amount: 33, note: "Set in GBP; one fee per cycle", url: "https://www.ucas.com" },
  { id: "common-app", label: "Common App (per US college)", amount: 75, note: "Most colleges charge USD 50–90; fee waivers exist", url: "https://www.commonapp.org" },
  { id: "uni-assist", label: "uni-assist (first choice / each additional)", amount: 75, note: "EUR 75 first, EUR 30 each additional (check source)", url: "https://www.uni-assist.de/en/" },
  { id: "studielink", label: "Studielink", amount: 0, note: "Free; some Dutch universities charge their own fee", url: "https://www.studielink.nl" },
  { id: "sat", label: "SAT", amount: 100, note: "Includes international fee; set in USD", url: "https://satsuite.collegeboard.org/sat" },
  { id: "translation", label: "Sworn translation + apostille (diploma + transcript)", amount: 120, note: "Varies by agency and number of pages", url: "https://www.mfa.bg" },
];
