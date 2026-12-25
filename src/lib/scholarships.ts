// Scholarships, grants and funding schemes relevant to Bulgarian and other EU
// students (M10). Only well-established schemes are listed. Amounts are given
// only where widely published; otherwise "see source". Eligibility rules
// change every cycle, so every record is "needs-review" until checked.

import { getProgramme, getUniversity } from "@/lib/catalog";
import { makeT, type T } from "@/i18n/translate";
import type { StudentState } from "@/lib/student-store";
import type { FieldId, StudyLevel, VerificationStatus } from "@/lib/types";

export type ScholarshipKind = "scholarship" | "grant" | "loan" | "aid";

/** Who can apply, by citizenship. */
export type Citizenship = "any" | "eu" | "non-eu" | "bulgarian";

export type Scholarship = {
  id: string;
  name: string;
  provider: string;
  kind: ScholarshipKind;
  /** Destination countries (University.country names). */
  countries: string[];
  levels: StudyLevel[];
  fields: FieldId[] | "any";
  citizenship: Citizenship;
  basis: "merit" | "need" | "merit-need";
  eligibility: string;
  coverage: string;
  /** Typical deadline, e.g. "December"; always check the source. */
  deadline: string;
  url: string;
  lastVerified: string;
  status: VerificationStatus;
};

const reviewed = { lastVerified: "2026-10-30", status: "needs-review" as const };

/** Awards for one university only, by catalogue id; null when we don't list that university. */
export const onlyAt: Record<string, string | null> = {
  "tu-delft-excellence": "tu-delft",
  "leiden-excellence": "leiden",
  "amsterdam-merit": "uva",
  "eth-esop": "eth",
  "epfl-excellence": null,
  "bocconi-merit": "bocconi",
  "polimi-merit": "polimi",
  "kuleuven-science": "ku-leuven",
  clarendon: "oxford",
  "rhodes-global": "oxford",
  "gates-cambridge": "cambridge",
  "us-need-blind": null,
  "knight-hennessy": null,
  "toronto-pearson": "toronto",
  "ubc-international-scholars": "ubc",
};

/** Funding a Bulgarian student at this university could look into, for the levels we list there. */
export function scholarshipsAt(universityId: string, country: string, levels: StudyLevel[]) {
  return scholarships.filter(
    (s) =>
      s.countries.includes(country) &&
      s.citizenship !== "non-eu" &&
      s.levels.some((l) => levels.includes(l)) &&
      (!(s.id in onlyAt) || onlyAt[s.id] === universityId),
  );
}

export const scholarships: Scholarship[] = [
  // Europe-wide
  {
    id: "erasmus-mundus",
    name: "Erasmus Mundus Joint Masters scholarships",
    provider: "European Commission",
    kind: "scholarship",
    countries: ["Multiple EU countries"],
    levels: ["master"],
    fields: "any",
    citizenship: "any",
    basis: "merit",
    eligibility: "Apply to an Erasmus Mundus Joint Master programme; selection by the consortium.",
    coverage: "Tuition, travel and a monthly allowance for the full programme.",
    deadline: "October to January (per programme)",
    url: "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en",
    ...reviewed,
  },
  {
    id: "erasmus-plus-exchange",
    name: "Erasmus+ study exchange grant",
    provider: "European Commission, via your home university",
    kind: "grant",
    countries: ["Multiple EU countries"],
    levels: ["bachelor", "master"],
    fields: "any",
    citizenship: "any",
    basis: "merit",
    eligibility: "For students already enrolled at a participating university, for a semester or year abroad.",
    coverage: "Monthly grant towards living costs during the exchange; see source.",
    deadline: "Set by your home university (often February–March)",
    url: "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students",
    ...reviewed,
  },
  // Germany
  {
    id: "daad-graduate",
    name: "DAAD Study Scholarships for Graduates",
    provider: "DAAD",
    kind: "scholarship",
    countries: ["Germany"],
    levels: ["master"],
    fields: "any",
    citizenship: "any",
    basis: "merit",
    eligibility: "Graduates from many countries (including Bulgaria) for a master's in Germany; check the DAAD database for your country.",
    coverage: "Monthly stipend, insurance and travel allowance; see source.",
    deadline: "Usually October–November for the next year",
    url: "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/",
    ...reviewed,
  },
  {
    id: "deutschlandstipendium",
    name: "Deutschlandstipendium",
    provider: "German federal government and private sponsors, via universities",
    kind: "scholarship",
    countries: ["Germany"],
    levels: ["bachelor", "master"],
    fields: "any",
    citizenship: "any",
    basis: "merit",
    eligibility: "Students (or admitted applicants) at participating German universities, regardless of nationality.",
    coverage: "EUR 300 per month, usually for one year and renewable.",
    deadline: "Set by each university (often spring or summer)",
    url: "https://www.deutschlandstipendium.de/deutschlandstipendium/en/home/home_node.html",
    ...reviewed,
  },
  // Netherlands
  {
    id: "holland-scholarship",
    name: "Holland Scholarship",
    provider: "Dutch Ministry of Education and Dutch universities",
    kind: "scholarship",
    countries: ["Netherlands"],
    levels: ["bachelor", "master"],
    fields: "any",
    citizenship: "non-eu",
    basis: "merit",
    eligibility: "Only for students from outside the EEA: Bulgarian and other EU citizens are not eligible.",
    coverage: "EUR 5,000 one-off in the first year.",
    deadline: "1 February or 1 May (per university)",
    url: "https://www.studyinnl.org/finances/holland-scholarship",
    ...reviewed,
  },
  {
    id: "nl-tuition-loan",
    name: "Dutch tuition fee loan (collegegeldkrediet)",
    provider: "DUO",
    kind: "loan",
    countries: ["Netherlands"],
    levels: ["bachelor", "master"],
    fields: "any",
    citizenship: "eu",
    basis: "need",
    eligibility: "EU/EEA students under 30 at a Dutch institution paying the statutory fee.",
    coverage: "Loan covering the statutory tuition fee; repaid after graduation.",
    deadline: "Apply after enrolment",
    url: "https://duo.nl/particulier/international-student/",
    ...reviewed,
  },
  {
    id: "tu-delft-excellence",
    name: "Justus & Louise van Effen Excellence Scholarship",
    provider: "TU Delft",
    kind: "scholarship",
    countries: ["Netherlands"],
    levels: ["master"],
    fields: ["engineering", "computing", "architecture", "natural-sciences", "mathematics"],
    citizenship: "any",
    basis: "merit",
    eligibility: "Excellent international applicants to TU Delft master's programmes; check nationality rules.",
    coverage: "Tuition and living costs; see source.",
    deadline: "December",
    url: "https://www.tudelft.nl/en/education/practical-matters/scholarships",
    ...reviewed,
  },
  {
    id: "leiden-excellence",
    name: "Leiden Excellence Scholarship (LExS)",
    provider: "Leiden University",
    kind: "scholarship",
    countries: ["Netherlands"],
    levels: ["master"],
    fields: "any",
    citizenship: "non-eu",
    basis: "merit",
    eligibility: "Excellent non-EEA master's applicants.",
    coverage: "Partial or full tuition waiver; see source.",
    deadline: "February",
    url: "https://www.universiteitleiden.nl/en/scholarships",
    ...reviewed,
  },
  {
    id: "amsterdam-merit",
    name: "Amsterdam Merit Scholarship",
    provider: "University of Amsterdam",
    kind: "scholarship",
    countries: ["Netherlands"],
    levels: ["master"],
    fields: "any",
    citizenship: "non-eu",
    basis: "merit",
    eligibility: "Excellent non-EU master's applicants.",
    coverage: "See source.",
    deadline: "January",
    url: "https://www.uva.nl/en/education/master-s/scholarships--tuition/scholarships-and-loans/amsterdam-merit-scholarship/amsterdam-merit-scholarships.html",
    ...reviewed,
  },
  // Switzerland
  {
    id: "eth-esop",
    name: "ETH Excellence Scholarship & Opportunity Programme (ESOP)",
    provider: "ETH Zurich",
    kind: "scholarship",
    countries: ["Switzerland"],
    levels: ["master"],
    fields: "any",
    citizenship: "any",
    basis: "merit",
    eligibility: "Outstanding applicants to ETH Zurich master's programmes, any nationality.",
    coverage: "Living and study costs plus a tuition waiver; see source.",
    deadline: "Together with the master's application (November–December)",
    url: "https://ethz.ch/en/studies/financial/scholarships/excellencescholarship.html",
    ...reviewed,
  },
  {
    id: "epfl-excellence",
    name: "EPFL Excellence Fellowships",
    provider: "EPFL",
    kind: "scholarship",
    countries: ["Switzerland"],
    levels: ["master"],
    fields: "any",
    citizenship: "any",
    basis: "merit",
    eligibility: "Excellent applicants to EPFL master's programmes.",
    coverage: "See source.",
    deadline: "December",
    url: "https://www.epfl.ch/education/master/admission/excellence-fellowships/",
    ...reviewed,
  },
  // Nordics
  {
    id: "si-global-professionals",
    name: "Swedish Institute Scholarships for Global Professionals",
    provider: "Swedish Institute",
    kind: "scholarship",
    countries: ["Sweden"],
    levels: ["master"],
    fields: "any",
    citizenship: "non-eu",
    basis: "merit",
    eligibility: "Only for citizens of eligible non-EU countries with work experience: EU citizens are not eligible.",
    coverage: "Tuition, living costs, insurance and travel grant.",
    deadline: "February",
    url: "https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/",
    ...reviewed,
  },
  {
    id: "dk-government",
    name: "Danish Government Scholarships",
    provider: "Danish Ministry of Higher Education, via universities",
    kind: "scholarship",
    countries: ["Denmark"],
    levels: ["bachelor", "master"],
    fields: "any",
    citizenship: "non-eu",
    basis: "merit",
    eligibility: "Only for non-EU/EEA students who pay tuition. EU students study tuition-free.",
    coverage: "Full or partial tuition waiver, sometimes a living grant.",
    deadline: "With the university application",
    url: "https://studyindenmark.dk/study-options/tuition-fees-scholarships",
    ...reviewed,
  },
  {
    id: "fi-university-scholarships",
    name: "Finnish university scholarships for fee-paying students",
    provider: "Finnish universities (e.g. University of Helsinki, Aalto)",
    kind: "scholarship",
    countries: ["Finland"],
    levels: ["bachelor", "master"],
    fields: "any",
    citizenship: "non-eu",
    basis: "merit",
    eligibility: "Students required to pay tuition (non-EU/EEA). EU students do not pay tuition.",
    coverage: "50–100% tuition waiver; see source.",
    deadline: "With the application (January)",
    url: "https://www.studyinfinland.fi/scholarships",
    ...reviewed,
  },
  // Italy
  {
    id: "it-dsu",
    name: "Italian regional right-to-study grants (DSU)",
    provider: "Regional agencies (e.g. ER.GO Emilia-Romagna, DSU Lombardia)",
    kind: "grant",
    countries: ["Italy"],
    levels: ["bachelor", "master"],
    fields: "any",
    citizenship: "any",
    basis: "need",
    eligibility: "Based on family income and assets (ISEE or equivalent for foreign students).",
    coverage: "Tuition exemption, cash grant and often housing or meals.",
    deadline: "Usually July–September",
    url: "https://www.er-go.it/index.php?id=6721",
    ...reviewed,
  },
  {
    id: "bocconi-merit",
    name: "Bocconi Merit Awards for international students",
    provider: "Bocconi University",
    kind: "scholarship",
    countries: ["Italy"],
    levels: ["bachelor", "master"],
    fields: ["business", "economics", "law", "social-sciences", "computing"],
    citizenship: "any",
    basis: "merit",
    eligibility: "International applicants with excellent academic records.",
    coverage: "Tuition waiver and/or cash award; see source.",
    deadline: "With the application",
    url: "https://www.unibocconi.it/en/applying-bocconi/scholarships-and-financial-aid",
    ...reviewed,
  },
  {
    id: "polimi-merit",
    name: "Politecnico di Milano Gold and Platinum Scholarships",
    provider: "Politecnico di Milano",
    kind: "scholarship",
    countries: ["Italy"],
    levels: ["master"],
    fields: ["engineering", "architecture", "arts-design", "computing"],
    citizenship: "any",
    basis: "merit",
    eligibility: "Excellent international master's applicants.",
    coverage: "Tuition waiver plus a cash award; see source.",
    deadline: "With the application",
    url: "https://www.polimi.it/en/international-prospective-students/laurea-magistrale-programmes-equivalent-to-master-of-science/scholarships",
    ...reviewed,
  },
  // France, Belgium, Ireland
  {
    id: "eiffel",
    name: "Eiffel Excellence Scholarship",
    provider: "French Ministry for Europe and Foreign Affairs / Campus France",
    kind: "scholarship",
    countries: ["France"],
    levels: ["master"],
    fields: ["engineering", "computing", "economics", "law", "social-sciences", "natural-sciences", "mathematics", "business"],
    citizenship: "any",
    basis: "merit",
    eligibility: "Non-French students nominated by a French higher-education institution; age limits apply.",
    coverage: "Monthly allowance, travel and insurance; see source.",
    deadline: "January (submitted by the institution)",
    url: "https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence",
    ...reviewed,
  },
  {
    id: "kuleuven-science",
    name: "Science@Leuven Scholarship",
    provider: "KU Leuven",
    kind: "scholarship",
    countries: ["Belgium"],
    levels: ["master"],
    fields: ["natural-sciences", "mathematics", "computing"],
    citizenship: "any",
    basis: "merit",
    eligibility: "Excellent international applicants to selected science master's programmes.",
    coverage: "See source.",
    deadline: "March",
    url: "https://www.kuleuven.be/english/admissions/scholarships",
    ...reviewed,
  },
  {
    id: "goi-ies",
    name: "Government of Ireland International Education Scholarship",
    provider: "Higher Education Authority (Ireland)",
    kind: "scholarship",
    countries: ["Ireland"],
    levels: ["master"],
    fields: "any",
    citizenship: "non-eu",
    basis: "merit",
    eligibility: "Only for non-EU/EEA students.",
    coverage: "Stipend and tuition waiver for one year; see source.",
    deadline: "March",
    url: "https://hea.ie/policy/internationalisation/goi-ies/",
    ...reviewed,
  },
  // United Kingdom
  {
    id: "clarendon",
    name: "Clarendon Fund Scholarships",
    provider: "University of Oxford",
    kind: "scholarship",
    countries: ["United Kingdom"],
    levels: ["master"],
    fields: "any",
    citizenship: "any",
    basis: "merit",
    eligibility: "All graduate applicants are considered automatically if they apply by the January deadline.",
    coverage: "Full fees and a living grant.",
    deadline: "December–January (graduate application deadline)",
    url: "https://www.ox.ac.uk/clarendon",
    ...reviewed,
  },
  {
    id: "gates-cambridge",
    name: "Gates Cambridge Scholarship",
    provider: "Gates Cambridge Trust",
    kind: "scholarship",
    countries: ["United Kingdom"],
    levels: ["master"],
    fields: "any",
    citizenship: "any",
    basis: "merit",
    eligibility: "Applicants from outside the UK to full-time postgraduate degrees at Cambridge.",
    coverage: "Full cost of study and living.",
    deadline: "October or December (depending on round)",
    url: "https://www.gatescambridge.org/apply/",
    ...reviewed,
  },
  {
    id: "rhodes-global",
    name: "Rhodes Scholarship (Global)",
    provider: "Rhodes Trust",
    kind: "scholarship",
    countries: ["United Kingdom"],
    levels: ["master"],
    fields: "any",
    citizenship: "any",
    basis: "merit",
    eligibility: "Postgraduate study at Oxford for applicants from countries without their own Rhodes constituency.",
    coverage: "Full fees and a living stipend.",
    deadline: "Usually summer of the year before entry",
    url: "https://www.rhodeshouse.ox.ac.uk/scholarships/the-rhodes-scholarship/",
    ...reviewed,
  },
  // North America
  {
    id: "us-need-blind",
    name: "Need-blind, full-need financial aid for international students",
    provider: "A few US colleges (e.g. Harvard, MIT, Yale, Princeton, Amherst, Dartmouth)",
    kind: "aid",
    countries: ["United States"],
    levels: ["bachelor"],
    fields: "any",
    citizenship: "any",
    basis: "need",
    eligibility: "Admission decided without regard to ability to pay; aid meets full demonstrated need. Requires CSS Profile and financial documents.",
    coverage: "Up to the full cost of attendance, depending on family income.",
    deadline: "November (early) or January (regular), with the application",
    url: "https://educationusa.state.gov/your-5-step-path-to-us-study/finance-your-studies",
    ...reviewed,
  },
  {
    id: "fulbright-bulgaria",
    name: "Fulbright graduate study grants for Bulgarian citizens",
    provider: "Bulgarian-American Fulbright Commission",
    kind: "scholarship",
    countries: ["United States"],
    levels: ["master"],
    fields: "any",
    citizenship: "bulgarian",
    basis: "merit",
    eligibility: "Bulgarian citizens with a bachelor's degree, for graduate study in the US.",
    coverage: "Tuition, living stipend, insurance and travel; see source.",
    deadline: "Check source (annual competition)",
    url: "https://www.fulbright.bg",
    ...reviewed,
  },
  {
    id: "knight-hennessy",
    name: "Knight-Hennessy Scholars",
    provider: "Stanford University",
    kind: "scholarship",
    countries: ["United States"],
    levels: ["master"],
    fields: "any",
    citizenship: "any",
    basis: "merit",
    eligibility: "Applicants to any Stanford graduate programme, any nationality, within a few years of their first degree.",
    coverage: "Full cost of attendance.",
    deadline: "October",
    url: "https://knight-hennessy.stanford.edu",
    ...reviewed,
  },
  {
    id: "toronto-pearson",
    name: "Lester B. Pearson International Scholarship",
    provider: "University of Toronto",
    kind: "scholarship",
    countries: ["Canada"],
    levels: ["bachelor"],
    fields: "any",
    citizenship: "non-eu",
    basis: "merit",
    eligibility: "International secondary-school students nominated by their school; exceptional academics and leadership.",
    coverage: "Tuition, books, fees and residence for four years.",
    deadline: "November (school nomination), then January",
    url: "https://future.utoronto.ca/pearson/about/",
    ...reviewed,
  },
  {
    id: "ubc-international-scholars",
    name: "UBC International Scholars Program",
    provider: "University of British Columbia",
    kind: "scholarship",
    countries: ["Canada"],
    levels: ["bachelor"],
    fields: "any",
    citizenship: "non-eu",
    basis: "merit-need",
    eligibility: "International students with strong academics and leadership who show financial need.",
    coverage: "Need-based award covering part or all of tuition and living costs.",
    deadline: "November–December",
    url: "https://you.ubc.ca/financial-planning/scholarships-awards-international-students/",
    ...reviewed,
  },
  // Bulgaria
  {
    id: "bg-state-scholarships",
    name: "Merit and social scholarships at Bulgarian state universities",
    provider: "Bulgarian state universities (Ministry of Education and Science funding)",
    kind: "scholarship",
    countries: ["Bulgaria"],
    levels: ["bachelor", "master"],
    fields: "any",
    citizenship: "eu",
    basis: "merit-need",
    eligibility: "Full-time students in state-funded places; awarded each semester for grades and/or family income.",
    coverage: "Monthly stipend set by each university; see source.",
    deadline: "Each semester (set by the university)",
    url: "https://www.mon.bg",
    ...reviewed,
  },
];

// ---------------------------------------------------------------------------
// Matching (M10). Scores scholarships against the student's profile, wizard
// answers and shortlist. Indicative only.

export type ScholarshipMatch = { scholarship: Scholarship; score: number; reasons: string[] };

function eligibleByCitizenship(s: Scholarship, euCitizen: boolean, bulgarian: boolean) {
  if (s.citizenship === "any") return true;
  if (s.citizenship === "eu") return euCitizen;
  if (s.citizenship === "non-eu") return !euCitizen;
  return bulgarian;
}

/** Destination countries the student is considering, from the wizard and shortlist. */
export function targetCountries(state: StudentState): string[] {
  const set = new Set<string>(state.wizard?.countries ?? []);
  for (const id of state.shortlist) {
    const p = getProgramme(id);
    if (p) set.add(getUniversity(p.universityId).country);
  }
  state.profile?.countries.forEach((c) => set.add(c));
  return [...set];
}

const english = makeT({});

/** Pass `t` to get the reasons in the UI language. */
export function matchScholarships(state: StudentState, t: T = english): ScholarshipMatch[] {
  const euCitizen = state.details.euCitizen ?? true;
  const nationality = state.details.nationality?.toLowerCase();
  const bulgarian = nationality ? nationality.startsWith("bulgar") : true;
  const level = state.wizard?.level ?? state.profile?.level;
  const fields = state.wizard?.fields ?? [];
  const countries = targetCountries(state);
  const need = state.wizard?.scholarship;
  const average = state.details.averageGrade ?? state.wizard?.averageGrade;

  const matches: ScholarshipMatch[] = [];
  for (const s of scholarships) {
    if (!eligibleByCitizenship(s, euCitizen, bulgarian)) continue;
    if (level && !s.levels.includes(level)) continue;

    let score = 0;
    const reasons: string[] = [];
    const countryHit = s.countries.find((c) => countries.includes(c));
    if (countryHit) {
      score += 3;
      reasons.push(t("You are considering {country}", { country: t(countryHit) }));
    } else if (s.countries.includes("Multiple EU countries") && countries.length > 0) {
      score += 1;
      reasons.push(t("Open across many European countries"));
    }
    if (s.fields === "any") {
      score += 0.5;
    } else {
      const hit = s.fields.find((f) => fields.includes(f));
      if (hit) {
        score += 2;
        reasons.push(t("Matches your field of study"));
      } else if (fields.length > 0) {
        continue;
      }
    }
    if (level) reasons.push(level === "bachelor" ? t("Open to bachelor students") : t("Open to master students"));
    if (s.citizenship === "bulgarian") {
      score += 1;
      reasons.push(t("Reserved for Bulgarian citizens"));
    }
    if (need === "essential" && s.basis !== "merit") {
      score += 1;
      reasons.push(t("Need-based: considers family finances"));
    }
    if (s.basis !== "need" && average !== undefined && average >= 5.5) {
      score += 1;
      reasons.push(t("Merit-based, and your average is {average}", { average: average.toFixed(2) }));
    }
    if (score >= 1) matches.push({ scholarship: s, score, reasons });
  }
  return matches.sort((a, b) => b.score - a.score);
}

export const scholarshipCountries = [...new Set(scholarships.flatMap((s) => s.countries))].sort();
