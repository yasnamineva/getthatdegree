// Programme catalogue. The drafts below only name programmes students look
// for; every requirement, fee and date comes from the sourced records in
// src/data/records. Without a record those fields stay empty.

import * as bgA from "@/lib/catalogue/bg-a";
import * as bgB from "@/lib/catalogue/bg-b";
import * as bgC from "@/lib/catalogue/bg-c";
import * as bgD from "@/lib/catalogue/bg-d";
import * as wNl from "@/lib/catalogue/w-nl";
import * as wNl2 from "@/lib/catalogue/w-nl2";
import * as wVia from "@/lib/catalogue/w-via";
import * as wUcasNl from "@/lib/catalogue/w-ucas-nl";
import * as wJan from "@/lib/catalogue/w-jan";
import * as wTr from "@/lib/catalogue/w-tr";
import * as wUk from "@/lib/catalogue/w-uk";
import * as wNordic from "@/lib/catalogue/w-nordic";
import * as wDach from "@/lib/catalogue/w-dach";
import * as wSouth from "@/lib/catalogue/w-south";
import * as wBg from "@/lib/catalogue/w-bg";
import * as wPl from "@/lib/catalogue/w-pl";
import * as wHu from "@/lib/catalogue/w-hu";
import * as wGr from "@/lib/catalogue/w-gr";
import * as wPt from "@/lib/catalogue/w-pt";
import * as wNo from "@/lib/catalogue/w-no";
import * as wEu from "@/lib/catalogue/w-eu";
import * as wOv from "@/lib/catalogue/w-ov";
import type { ProgrammeDraft } from "@/lib/catalogue/draft";
import { confirmedDeadlines, documentRequirements, entryFrom, getRecord, yearlyTuitionEur } from "@/lib/records";
import type {
  EntryRequirements,
  LanguageTestId,
  Programme,
  Region,
  University,
} from "@/lib/types";

const added = [wNl, wUk, wNordic, wDach, wSouth, wBg, wPl, wHu, wGr, wPt, wNo, wEu, wOv, wNl2, wVia, wUcasNl, wJan, wTr];

export const universities: University[] = [
  // Bulgaria
  { id: "sofia-university", name: "Sofia University St. Kliment Ohridski", city: "Sofia", country: "Bulgaria", region: "bulgaria", website: "https://www.uni-sofia.bg" },
  { id: "tu-sofia", name: "Technical University of Sofia", city: "Sofia", country: "Bulgaria", region: "bulgaria", website: "https://www.tu-sofia.bg" },
  { id: "mu-plovdiv", name: "Medical University of Plovdiv", city: "Plovdiv", country: "Bulgaria", region: "bulgaria", website: "https://www.mu-plovdiv.bg" },
  { id: "mu-sofia", name: "Medical University of Sofia", city: "Sofia", country: "Bulgaria", region: "bulgaria", website: "https://mu-sofia.bg" },
  { id: "unwe", name: "University of National and World Economy", city: "Sofia", country: "Bulgaria", region: "bulgaria", website: "https://www.unwe.bg" },
  { id: "aubg", name: "American University in Bulgaria", city: "Blagoevgrad", country: "Bulgaria", region: "bulgaria", website: "https://www.aubg.edu" },
  ...[bgA, bgB, bgC, bgD].flatMap((g) => g.universities),
  // Netherlands
  { id: "uva", name: "University of Amsterdam", city: "Amsterdam", country: "Netherlands", region: "europe", website: "https://www.uva.nl" },
  { id: "tu-delft", name: "Delft University of Technology", city: "Delft", country: "Netherlands", region: "europe", website: "https://www.tudelft.nl" },
  { id: "leiden", name: "Leiden University", city: "The Hague", country: "Netherlands", region: "europe", website: "https://www.universiteitleiden.nl" },
  { id: "rug", name: "University of Groningen", city: "Groningen", country: "Netherlands", region: "europe", website: "https://www.rug.nl" },
  { id: "maastricht", name: "Maastricht University", city: "Maastricht", country: "Netherlands", region: "europe", website: "https://www.maastrichtuniversity.nl" },
  { id: "eur", name: "Erasmus University Rotterdam", city: "Rotterdam", country: "Netherlands", region: "europe", website: "https://www.eur.nl" },
  { id: "tue", name: "Eindhoven University of Technology", city: "Eindhoven", country: "Netherlands", region: "europe", website: "https://www.tue.nl" },
  // Germany
  { id: "tum", name: "Technical University of Munich", city: "Munich", country: "Germany", region: "europe", website: "https://www.tum.de" },
  { id: "rwth", name: "RWTH Aachen University", city: "Aachen", country: "Germany", region: "europe", website: "https://www.rwth-aachen.de" },
  { id: "mannheim", name: "University of Mannheim", city: "Mannheim", country: "Germany", region: "europe", website: "https://www.uni-mannheim.de" },
  { id: "constructor", name: "Constructor University", city: "Bremen", country: "Germany", region: "europe", website: "https://constructor.university" },
  // Austria
  { id: "univie", name: "University of Vienna", city: "Vienna", country: "Austria", region: "europe", website: "https://www.univie.ac.at" },
  { id: "tu-wien", name: "TU Wien", city: "Vienna", country: "Austria", region: "europe", website: "https://www.tuwien.at" },
  { id: "wu", name: "WU Vienna University of Economics and Business", city: "Vienna", country: "Austria", region: "europe", website: "https://www.wu.ac.at" },
  // Denmark
  { id: "aarhus", name: "Aarhus University", city: "Aarhus", country: "Denmark", region: "europe", website: "https://international.au.dk" },
  { id: "dtu", name: "Technical University of Denmark", city: "Lyngby", country: "Denmark", region: "europe", website: "https://www.dtu.dk" },
  { id: "cbs", name: "Copenhagen Business School", city: "Copenhagen", country: "Denmark", region: "europe", website: "https://www.cbs.dk" },
  // United Kingdom
  { id: "edinburgh", name: "University of Edinburgh", city: "Edinburgh", country: "United Kingdom", region: "europe", website: "https://www.ed.ac.uk" },
  { id: "ucl", name: "University College London", city: "London", country: "United Kingdom", region: "europe", website: "https://www.ucl.ac.uk" },
  { id: "kcl", name: "King's College London", city: "London", country: "United Kingdom", region: "europe", website: "https://www.kcl.ac.uk" },
  { id: "oxford", name: "University of Oxford", city: "Oxford", country: "United Kingdom", region: "europe", website: "https://www.ox.ac.uk" },
  { id: "cambridge", name: "University of Cambridge", city: "Cambridge", country: "United Kingdom", region: "europe", website: "https://www.cam.ac.uk" },
  { id: "manchester", name: "University of Manchester", city: "Manchester", country: "United Kingdom", region: "europe", website: "https://www.manchester.ac.uk" },
  { id: "glasgow", name: "University of Glasgow", city: "Glasgow", country: "United Kingdom", region: "europe", website: "https://www.gla.ac.uk" },
  { id: "ual", name: "University of the Arts London", city: "London", country: "United Kingdom", region: "europe", website: "https://www.arts.ac.uk" },
  // Ireland
  { id: "tcd", name: "Trinity College Dublin", city: "Dublin", country: "Ireland", region: "europe", website: "https://www.tcd.ie" },
  { id: "ucd", name: "University College Dublin", city: "Dublin", country: "Ireland", region: "europe", website: "https://www.ucd.ie" },
  // Italy
  { id: "bocconi", name: "Bocconi University", city: "Milan", country: "Italy", region: "europe", website: "https://www.unibocconi.it" },
  { id: "polimi", name: "Politecnico di Milano", city: "Milan", country: "Italy", region: "europe", website: "https://www.polimi.it" },
  { id: "unibo", name: "University of Bologna", city: "Bologna", country: "Italy", region: "europe", website: "https://www.unibo.it" },
  // Spain
  { id: "ie", name: "IE University", city: "Madrid", country: "Spain", region: "europe", website: "https://www.ie.edu" },
  { id: "uc3m", name: "Universidad Carlos III de Madrid", city: "Madrid", country: "Spain", region: "europe", website: "https://www.uc3m.es" },
  { id: "upf", name: "Pompeu Fabra University", city: "Barcelona", country: "Spain", region: "europe", website: "https://www.upf.edu" },
  // France
  { id: "sciences-po", name: "Sciences Po", city: "Paris", country: "France", region: "europe", website: "https://www.sciencespo.fr" },
  // Belgium
  { id: "ku-leuven", name: "KU Leuven", city: "Leuven", country: "Belgium", region: "europe", website: "https://www.kuleuven.be" },
  // Sweden
  { id: "lund", name: "Lund University", city: "Lund", country: "Sweden", region: "europe", website: "https://www.lunduniversity.lu.se" },
  { id: "kth", name: "KTH Royal Institute of Technology", city: "Stockholm", country: "Sweden", region: "europe", website: "https://www.kth.se" },
  // Finland
  { id: "helsinki", name: "University of Helsinki", city: "Helsinki", country: "Finland", region: "europe", website: "https://www.helsinki.fi" },
  { id: "aalto", name: "Aalto University", city: "Espoo", country: "Finland", region: "europe", website: "https://www.aalto.fi" },
  // Czech Republic
  { id: "charles", name: "Charles University", city: "Prague", country: "Czech Republic", region: "europe", website: "https://cuni.cz" },
  // Switzerland
  { id: "eth", name: "ETH Zurich", city: "Zurich", country: "Switzerland", region: "europe", website: "https://ethz.ch" },
  { id: "ehl", name: "EHL Hospitality Business School", city: "Lausanne", country: "Switzerland", region: "europe", website: "https://www.ehl.edu" },
  // United States
  { id: "umich", name: "University of Michigan", city: "Ann Arbor", country: "United States", region: "global", website: "https://umich.edu" },
  { id: "nyu", name: "New York University", city: "New York", country: "United States", region: "global", website: "https://www.nyu.edu" },
  // Canada
  { id: "toronto", name: "University of Toronto", city: "Toronto", country: "Canada", region: "global", website: "https://www.utoronto.ca" },
  { id: "ubc", name: "University of British Columbia", city: "Vancouver", country: "Canada", region: "global", website: "https://www.ubc.ca" },
  { id: "mcgill", name: "McGill University", city: "Montreal", country: "Canada", region: "global", website: "https://www.mcgill.ca" },
  // Australia
  { id: "melbourne", name: "University of Melbourne", city: "Melbourne", country: "Australia", region: "global", website: "https://www.unimelb.edu.au" },
  { id: "unsw", name: "UNSW Sydney", city: "Sydney", country: "Australia", region: "global", website: "https://www.unsw.edu.au" },
  ...added.flatMap((g) => g.universities),
];

const testNames: Record<LanguageTestId, string> = {
  ielts: "IELTS Academic",
  toefl: "TOEFL iBT",
  cambridge: "Cambridge English",
  pte: "PTE Academic",
  duolingo: "Duolingo English Test",
  testdaf: "TestDaF",
  dsh: "DSH",
  goethe: "Goethe-Zertifikat",
  "delf-dalf": "DELF/DALF",
  dele: "DELE",
  cils: "CILS",
  nt2: "NT2",
};

/**
 * Human-readable lines for structured entry requirements. Pass the page's `t`
 * to translate; without it the lines stay in English (used for catalogue data).
 */
export function describeEntry(entry: EntryRequirements | undefined, t: (key: string, vars?: Record<string, string | number>) => string = fill): string[] {
  if (!entry) return [];
  const lines: string[] = [];
  if (entry.minGradeBg !== undefined)
    lines.push(t("School average around {grade} or higher (Bulgarian scale, indicative)", { grade: entry.minGradeBg.toFixed(2) }));
  if (entry.requiredSubjects?.length) lines.push(t("Strong results in {subjects}", { subjects: entry.requiredSubjects.map((s) => t(s)).join(", ") }));
  if (entry.languageTests?.length)
    lines.push(t("Language: {tests}", { tests: entry.languageTests.map((x) => `${testNames[x.test]} ${x.min}`).join(t(" or ")) }));
  entry.admissionTests?.forEach((x) => lines.push(t("Admission test: {test}", { test: t(x) })));
  if (entry.interview) lines.push(t("Interview"));
  if (entry.portfolio) lines.push(t("Portfolio or creative submission"));
  if (entry.numerusFixus) lines.push(t("Limited places with a selection procedure (numerus fixus)"));
  return lines;
}

function fill(key: string, vars?: Record<string, string | number>) {
  return vars ? key.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`)) : key;
}

/** Translate intake labels such as "September 2027" while keeping the year. */
export function localizeIntake(intake: string, t: (key: string, vars?: Record<string, string | number>) => string) {
  const m = intake.match(/^(.*) (\d{4})$/);
  return m ? t(`${m[1]} {year}`, { year: m[2] }) : t(intake);
}

export function languageTestName(test: LanguageTestId) {
  return testNames[test];
}

function programme(d: ProgrammeDraft): Programme {
  const record = getRecord(d.id);
  const usable = record && record.status !== "withdrawn" && record.status !== "archived" ? record : undefined;
  const entry = entryFrom(usable);
  return {
    id: d.id,
    universityId: d.universityId,
    name: usable?.officialTitle ?? d.name,
    level: usable?.degreeLevel ?? d.level ?? "bachelor",
    field: d.field,
    fieldId: d.fieldId,
    language: usable?.teachingLanguages.join(" / ") || (d.language ?? "English"),
    durationYears: usable?.durationYears ?? d.durationYears,
    tuitionEurPerYear: yearlyTuitionEur(usable),
    intake: usable?.intake ?? d.intake,
    applicationRoute: d.route,
    routeId: d.routeId,
    entry,
    requirements: (usable?.requirements ?? []).filter((r) => r.type !== "document").map((r) => r.summary),
    documents: documentRequirements(usable).map((r) => r.summary),
    deadlines: confirmedDeadlines(usable),
    sourceUrl: usable?.programmeUrl ?? universities.find((u) => u.id === d.universityId)!.website,
    lastVerified: usable?.checkedAt ?? null,
    status: !usable ? "unverified" : usable.review && (usable.status === "verified" || usable.status === "published") ? "verified" : "needs-review",
    record: usable,
  };
}

export const programmes: Programme[] = [
  // --- Bulgaria -------------------------------------------------------------
  ...[bgA, bgB, bgC, bgD].flatMap((g) => g.drafts.map(programme)),
  programme({
    id: "su-computer-science",
    universityId: "sofia-university",
    name: "Computer Science (BSc)",
    field: "Computer Science",
    fieldId: "computing",
    language: "Bulgarian",
    durationYears: 4,
    intake: "Autumn 2027",
    route: "Direct application to the university",
    routeId: "bg-direct",
  }),
  programme({
    id: "tu-sofia-engineering-en",
    universityId: "tu-sofia",
    name: "Computer Systems and Technologies (English)",
    field: "Engineering",
    fieldId: "engineering",
    durationYears: 4,
    intake: "Autumn 2027",
    route: "Direct application to the university",
    routeId: "bg-direct",
  }),
  programme({
    id: "mup-medicine-en",
    universityId: "mu-plovdiv",
    name: "Medicine (English, MD)",
    field: "Medicine",
    fieldId: "medicine",
    durationYears: 6,
    intake: "Autumn 2027",
    route: "Direct application with entrance exam",
    routeId: "bg-direct",
  }),
  programme({
    id: "mus-dental-medicine",
    universityId: "mu-sofia",
    name: "Dental Medicine",
    field: "Dentistry",
    fieldId: "medicine",
    language: "Bulgarian",
    durationYears: 6,
    intake: "Autumn 2027",
    route: "Direct application with entrance exam",
    routeId: "bg-direct",
  }),
  programme({
    id: "unwe-economics",
    universityId: "unwe",
    name: "Economics (BSc)",
    field: "Economics",
    fieldId: "economics",
    language: "Bulgarian",
    durationYears: 4,
    intake: "Autumn 2027",
    route: "Direct application (Matura or entrance exam)",
    routeId: "bg-direct",
  }),
  programme({
    id: "unwe-tourism",
    universityId: "unwe",
    name: "Economics of Tourism (BSc)",
    field: "Tourism",
    fieldId: "hospitality",
    language: "Bulgarian",
    durationYears: 4,
    intake: "Autumn 2027",
    route: "Direct application (Matura or entrance exam)",
    routeId: "bg-direct",
  }),
  programme({
    id: "su-primary-pedagogy",
    universityId: "sofia-university",
    name: "Preschool and Primary School Pedagogy (BEd)",
    field: "Education",
    fieldId: "education",
    language: "Bulgarian",
    durationYears: 4,
    intake: "Autumn 2027",
    route: "Direct application to the university",
    routeId: "bg-direct",
  }),
  programme({
    id: "aubg-business",
    universityId: "aubg",
    name: "Business Administration (BA)",
    field: "Business",
    fieldId: "business",
    durationYears: 4,
    intake: "Fall 2027",
    route: "Direct application (rolling admission)",
    routeId: "bg-direct",
  }),

  // --- Netherlands ----------------------------------------------------------
  programme({
    id: "uva-psychology",
    universityId: "uva",
    name: "Psychology (BSc, English track)",
    field: "Psychology",
    fieldId: "psychology",
    durationYears: 3,
    intake: "September 2027",
    route: "Studielink, then university portal",
    routeId: "studielink",
  }),
  programme({
    id: "uva-communication",
    universityId: "uva",
    name: "Communication Science (BSc, English track)",
    field: "Communication",
    fieldId: "media",
    durationYears: 3,
    intake: "September 2027",
    route: "Studielink, then selection procedure",
    routeId: "studielink",
  }),
  programme({
    id: "tudelft-aerospace",
    universityId: "tu-delft",
    name: "Aerospace Engineering (BSc)",
    field: "Engineering",
    fieldId: "engineering",
    durationYears: 3,
    intake: "September 2027",
    route: "Studielink, numerus fixus selection",
    routeId: "studielink",
  }),
  programme({
    id: "tudelft-cs-msc",
    universityId: "tu-delft",
    level: "master",
    name: "Computer Science (MSc)",
    field: "Computer Science",
    fieldId: "computing",
    durationYears: 2,
    intake: "September 2027",
    route: "Studielink, then TU Delft application",
    routeId: "studielink",
  }),
  programme({
    id: "leiden-international-studies",
    universityId: "leiden",
    name: "International Studies (BA)",
    field: "International Studies",
    fieldId: "social-sciences",
    durationYears: 3,
    intake: "September 2027",
    route: "Studielink, then Leiden application",
    routeId: "studielink",
  }),
  programme({
    id: "rug-international-business",
    universityId: "rug",
    name: "International Business (BSc)",
    field: "Business",
    fieldId: "business",
    durationYears: 3,
    intake: "September 2027",
    route: "Studielink, then Progress WWW portal",
    routeId: "studielink",
  }),
  programme({
    id: "maastricht-european-law",
    universityId: "maastricht",
    name: "European Law School (LLB)",
    field: "Law",
    fieldId: "law",
    durationYears: 3,
    intake: "September 2027",
    route: "Studielink, then Maastricht application",
    routeId: "studielink",
  }),
  programme({
    id: "eur-ibeb",
    universityId: "eur",
    name: "International Bachelor in Economics and Business Economics (IBEB)",
    field: "Economics",
    fieldId: "economics",
    durationYears: 3,
    intake: "September 2027",
    route: "Studielink, numerus fixus selection",
    routeId: "studielink",
  }),
  programme({
    id: "tue-computer-science",
    universityId: "tue",
    name: "Computer Science and Engineering (BSc)",
    field: "Computer Science",
    fieldId: "computing",
    durationYears: 3,
    intake: "September 2027",
    route: "Studielink, then TU/e application",
    routeId: "studielink",
  }),

  // --- Germany --------------------------------------------------------------
  programme({
    id: "tum-informatics-msc",
    universityId: "tum",
    level: "master",
    name: "Informatics (MSc)",
    field: "Computer Science",
    fieldId: "computing",
    durationYears: 2,
    intake: "Winter semester 2027",
    route: "TUMonline portal",
    routeId: "de-direct",
  }),
  programme({
    id: "tum-mathematics",
    universityId: "tum",
    name: "Mathematics (BSc)",
    field: "Mathematics",
    fieldId: "mathematics",
    language: "German",
    durationYears: 3,
    intake: "Winter semester 2027",
    route: "TUMonline portal",
    routeId: "de-direct",
  }),
  programme({
    id: "rwth-mechanical",
    universityId: "rwth",
    name: "Mechanical Engineering (BSc)",
    field: "Engineering",
    fieldId: "engineering",
    language: "German",
    durationYears: 3.5,
    intake: "Winter semester 2027",
    route: "RWTHonline application",
    routeId: "de-direct",
  }),
  programme({
    id: "mannheim-business",
    universityId: "mannheim",
    name: "Business Administration (BSc)",
    field: "Business",
    fieldId: "business",
    language: "German",
    durationYears: 3,
    intake: "Fall semester 2027",
    route: "University of Mannheim online portal",
    routeId: "de-direct",
  }),
  programme({
    id: "constructor-computer-science",
    universityId: "constructor",
    name: "Computer Science (BSc)",
    field: "Computer Science",
    fieldId: "computing",
    durationYears: 3,
    intake: "Fall 2027",
    route: "Direct application to the university",
    routeId: "de-direct",
  }),

  // --- Austria --------------------------------------------------------------
  programme({
    id: "univie-economics",
    universityId: "univie",
    name: "Economics (BSc)",
    field: "Economics",
    fieldId: "economics",
    language: "German",
    durationYears: 3,
    intake: "Winter semester 2027",
    route: "u:space online application",
    routeId: "eu-direct",
  }),
  programme({
    id: "tuwien-architecture",
    universityId: "tu-wien",
    name: "Architecture (BSc)",
    field: "Architecture",
    fieldId: "architecture",
    language: "German",
    durationYears: 3,
    intake: "Winter semester 2027",
    route: "TISS online application",
    routeId: "eu-direct",
  }),
  programme({
    id: "wu-business-economics",
    universityId: "wu",
    name: "Business and Economics (BSc, English)",
    field: "Business",
    fieldId: "business",
    durationYears: 3,
    intake: "Winter semester 2027",
    route: "WU online application",
    routeId: "eu-direct",
  }),

  // --- Denmark --------------------------------------------------------------
  programme({
    id: "aarhus-business",
    universityId: "aarhus",
    name: "Economics and Business Administration (BSc)",
    field: "Business",
    fieldId: "business",
    durationYears: 3,
    intake: "September 2027",
    route: "optagelse.dk national portal",
    routeId: "optagelse",
  }),
  programme({
    id: "dtu-general-engineering",
    universityId: "dtu",
    name: "General Engineering (BSc)",
    field: "Engineering",
    fieldId: "engineering",
    durationYears: 3,
    intake: "September 2027",
    route: "optagelse.dk national portal",
    routeId: "optagelse",
  }),
  programme({
    id: "cbs-ibp",
    universityId: "cbs",
    name: "International Business and Politics (BSc)",
    field: "Politics",
    fieldId: "social-sciences",
    durationYears: 3,
    intake: "September 2027",
    route: "optagelse.dk national portal",
    routeId: "optagelse",
  }),

  // --- United Kingdom -------------------------------------------------------
  programme({
    id: "edinburgh-informatics",
    universityId: "edinburgh",
    name: "Artificial Intelligence and Computer Science (BSc)",
    field: "Computer Science",
    fieldId: "computing",
    durationYears: 4,
    intake: "September 2027",
    route: "UCAS (counts toward your 5 UCAS choices)",
    routeId: "ucas",
  }),
  programme({
    id: "ucl-architecture",
    universityId: "ucl",
    name: "Architecture (BSc)",
    field: "Architecture",
    fieldId: "architecture",
    durationYears: 3,
    intake: "September 2027",
    route: "UCAS (counts toward your 5 UCAS choices)",
    routeId: "ucas",
  }),
  programme({
    id: "ucl-education-studies",
    universityId: "ucl",
    name: "Education Studies (BA)",
    field: "Education",
    fieldId: "education",
    durationYears: 3,
    intake: "September 2027",
    route: "UCAS (counts toward your 5 UCAS choices)",
    routeId: "ucas",
  }),
  programme({
    id: "kcl-law",
    universityId: "kcl",
    name: "Law (LLB)",
    field: "Law",
    fieldId: "law",
    durationYears: 3,
    intake: "September 2027",
    route: "UCAS (counts toward your 5 UCAS choices)",
    routeId: "ucas",
  }),
  programme({
    id: "kcl-nursing",
    universityId: "kcl",
    name: "Adult Nursing (BSc)",
    field: "Nursing",
    fieldId: "health",
    durationYears: 3,
    intake: "September 2027",
    route: "UCAS (counts toward your 5 UCAS choices)",
    routeId: "ucas",
  }),
  programme({
    id: "oxford-ppe",
    universityId: "oxford",
    name: "Philosophy, Politics and Economics (BA)",
    field: "Politics",
    fieldId: "social-sciences",
    durationYears: 3,
    intake: "October 2028",
    route: "UCAS (Oxford early deadline)",
    routeId: "ucas",
  }),
  programme({
    id: "cambridge-medicine",
    universityId: "cambridge",
    name: "Medicine (MB/BChir)",
    field: "Medicine",
    fieldId: "medicine",
    durationYears: 6,
    intake: "October 2028",
    route: "UCAS (Cambridge early deadline)",
    routeId: "ucas",
  }),
  programme({
    id: "manchester-mechanical",
    universityId: "manchester",
    name: "Mechanical Engineering (BEng)",
    field: "Engineering",
    fieldId: "engineering",
    durationYears: 3,
    intake: "September 2027",
    route: "UCAS (counts toward your 5 UCAS choices)",
    routeId: "ucas",
  }),
  programme({
    id: "glasgow-english-literature",
    universityId: "glasgow",
    name: "English Literature (MA Hons)",
    field: "Literature",
    fieldId: "languages",
    durationYears: 4,
    intake: "September 2027",
    route: "UCAS (counts toward your 5 UCAS choices)",
    routeId: "ucas",
  }),
  programme({
    id: "ual-graphic-communication",
    universityId: "ual",
    name: "Graphic Communication Design (BA Hons)",
    field: "Graphic Design",
    fieldId: "arts-design",
    durationYears: 3,
    intake: "September 2027",
    route: "UCAS, then portfolio review",
    routeId: "ucas",
  }),

  // --- Ireland --------------------------------------------------------------
  programme({
    id: "tcd-computer-science",
    universityId: "tcd",
    name: "Computer Science (BA Mod)",
    field: "Computer Science",
    fieldId: "computing",
    durationYears: 4,
    intake: "September 2027",
    route: "CAO central application",
    routeId: "eu-direct",
  }),
  programme({
    id: "ucd-agricultural-science",
    universityId: "ucd",
    name: "Agricultural Science (BAgrSc)",
    field: "Agriculture",
    fieldId: "environment",
    durationYears: 4,
    intake: "September 2027",
    route: "CAO central application",
    routeId: "eu-direct",
  }),

  // --- Italy ----------------------------------------------------------------
  programme({
    id: "bocconi-bemacs",
    universityId: "bocconi",
    name: "Economics, Management and Computer Science (BSc)",
    field: "Economics",
    fieldId: "economics",
    durationYears: 3,
    intake: "September 2027",
    route: "Bocconi online application",
    routeId: "eu-direct",
  }),
  programme({
    id: "bocconi-msc-finance",
    universityId: "bocconi",
    level: "master",
    name: "Finance (MSc)",
    field: "Finance",
    fieldId: "economics",
    durationYears: 2,
    intake: "September 2027",
    route: "Bocconi online application",
    routeId: "eu-direct",
  }),
  programme({
    id: "polimi-product-design",
    universityId: "polimi",
    name: "Product Design (BSc)",
    field: "Design",
    fieldId: "arts-design",
    durationYears: 3,
    intake: "September 2027",
    route: "Politecnico di Milano online services",
    routeId: "eu-direct",
  }),
  programme({
    id: "unibo-business-economics",
    universityId: "unibo",
    name: "Business and Economics (BSc, English)",
    field: "Business",
    fieldId: "business",
    durationYears: 3,
    intake: "September 2027",
    route: "Studenti Online application",
    routeId: "eu-direct",
  }),

  // --- Spain ----------------------------------------------------------------
  programme({
    id: "ie-bba",
    universityId: "ie",
    name: "Bachelor in Business Administration",
    field: "Business",
    fieldId: "business",
    durationYears: 4,
    intake: "September 2027",
    route: "IE online application (rolling rounds)",
    routeId: "eu-direct",
  }),
  programme({
    id: "uc3m-computer-science",
    universityId: "uc3m",
    name: "Computer Science and Engineering (Bachelor, English)",
    field: "Computer Science",
    fieldId: "computing",
    durationYears: 4,
    intake: "September 2027",
    route: "UC3M pre-registration with UNEDasiss accreditation",
    routeId: "eu-direct",
  }),
  programme({
    id: "upf-translation",
    universityId: "upf",
    name: "Translation and Interpreting (Bachelor)",
    field: "Translation",
    fieldId: "languages",
    language: "Spanish, Catalan and English",
    durationYears: 4,
    intake: "September 2027",
    route: "Catalan university pre-registration",
    routeId: "eu-direct",
  }),

  // --- France ---------------------------------------------------------------
  programme({
    id: "sciences-po-undergraduate",
    universityId: "sciences-po",
    name: "Undergraduate College (Bachelor of Arts)",
    field: "Social Sciences",
    fieldId: "social-sciences",
    durationYears: 3,
    intake: "September 2027",
    route: "Sciences Po admissions portal",
    routeId: "eu-direct",
  }),

  // --- Belgium --------------------------------------------------------------
  programme({
    id: "kuleuven-philosophy",
    universityId: "ku-leuven",
    name: "Philosophy (Bachelor, English)",
    field: "Philosophy",
    fieldId: "humanities",
    durationYears: 3,
    intake: "September 2027",
    route: "KU Leuven online application",
    routeId: "eu-direct",
  }),

  // --- Sweden ---------------------------------------------------------------
  programme({
    id: "lund-development-studies",
    universityId: "lund",
    name: "Development Studies (BSc)",
    field: "Development Studies",
    fieldId: "social-sciences",
    durationYears: 3,
    intake: "Autumn 2027",
    route: "universityadmissions.se",
    routeId: "eu-direct",
  }),
  programme({
    id: "kth-sustainable-technology",
    universityId: "kth",
    level: "master",
    name: "Sustainable Technology (MSc)",
    field: "Sustainability",
    fieldId: "environment",
    durationYears: 2,
    intake: "Autumn 2027",
    route: "universityadmissions.se",
    routeId: "eu-direct",
  }),

  // --- Finland --------------------------------------------------------------
  programme({
    id: "helsinki-science",
    universityId: "helsinki",
    name: "Bachelor's Programme in Science",
    field: "Natural Sciences",
    fieldId: "natural-sciences",
    durationYears: 3,
    intake: "Autumn 2027",
    route: "Studyinfo.fi (separate application)",
    routeId: "eu-direct",
  }),
  programme({
    id: "aalto-digital-systems",
    universityId: "aalto",
    name: "Digital Systems and Design (BSc)",
    field: "Engineering",
    fieldId: "engineering",
    durationYears: 3,
    intake: "Autumn 2027",
    route: "Studyinfo.fi (separate application)",
    routeId: "eu-direct",
  }),

  // --- Czech Republic -------------------------------------------------------
  programme({
    id: "charles-general-medicine",
    universityId: "charles",
    name: "General Medicine (English)",
    field: "Medicine",
    fieldId: "medicine",
    durationYears: 6,
    intake: "October 2027",
    route: "Charles University online application",
    routeId: "eu-direct",
  }),

  // --- Switzerland ----------------------------------------------------------
  programme({
    id: "eth-mathematics",
    universityId: "eth",
    name: "Mathematics (BSc)",
    field: "Mathematics",
    fieldId: "mathematics",
    language: "German",
    durationYears: 3,
    intake: "September 2027",
    route: "ETH online application",
    routeId: "eu-direct",
  }),
  programme({
    id: "ehl-hospitality",
    universityId: "ehl",
    name: "Bachelor in International Hospitality Management",
    field: "Hospitality",
    fieldId: "hospitality",
    durationYears: 4,
    intake: "September 2027",
    route: "EHL online application",
    routeId: "intl-direct",
  }),

  // --- United States --------------------------------------------------------
  programme({
    id: "umich-computer-science",
    universityId: "umich",
    name: "Computer Science (BSE)",
    field: "Computer Science",
    fieldId: "computing",
    durationYears: 4,
    intake: "Fall 2027",
    route: "Common App",
    routeId: "common-app",
  }),
  programme({
    id: "nyu-film-tv",
    universityId: "nyu",
    name: "Film and Television (BFA)",
    field: "Film",
    fieldId: "media",
    durationYears: 4,
    intake: "Fall 2027",
    route: "Common App plus creative submission",
    routeId: "common-app",
  }),

  // --- Canada ---------------------------------------------------------------
  programme({
    id: "toronto-life-sci",
    universityId: "toronto",
    name: "Life Sciences (BSc)",
    field: "Biology",
    fieldId: "natural-sciences",
    durationYears: 4,
    intake: "Fall 2027",
    route: "OUAC 105 application",
    routeId: "ouac",
  }),
  programme({
    id: "ubc-natural-resources",
    universityId: "ubc",
    name: "Natural Resources Conservation (BSc)",
    field: "Conservation",
    fieldId: "environment",
    durationYears: 4,
    intake: "Fall 2027",
    route: "UBC online application",
    routeId: "intl-direct",
  }),
  programme({
    id: "mcgill-psychology",
    universityId: "mcgill",
    name: "Psychology (BA)",
    field: "Psychology",
    fieldId: "psychology",
    durationYears: 4,
    intake: "Fall 2027",
    route: "McGill online application",
    routeId: "intl-direct",
  }),

  // --- Australia ------------------------------------------------------------
  programme({
    id: "melbourne-commerce",
    universityId: "melbourne",
    name: "Bachelor of Commerce",
    field: "Business",
    fieldId: "business",
    durationYears: 3,
    intake: "February 2028",
    route: "Direct international application",
    routeId: "intl-direct",
  }),
  programme({
    id: "unsw-media",
    universityId: "unsw",
    name: "Bachelor of Media (Communication and Journalism)",
    field: "Journalism",
    fieldId: "media",
    durationYears: 3,
    intake: "February 2028",
    route: "Direct international application",
    routeId: "intl-direct",
  }),

  // --- Added in December 2026 ------------------------------------------------
  ...added.flatMap((g) => g.drafts.map(programme)),
];

export const countries = [...new Set(universities.map((u) => u.country))].sort();
export const fields = [...new Set(programmes.map((p) => p.field))].sort();

const universityById = new Map(universities.map((u) => [u.id, u]));

export function getUniversity(id: string) {
  const university = universityById.get(id);
  if (!university) throw new Error(`Unknown university ${id}`);
  return university;
}

export function getProgramme(id: string) {
  return programmes.find((p) => p.id === id);
}

export function regionOfCountry(country: string): Region {
  return universities.find((u) => u.country === country)?.region ?? "global";
}

export function programmeRegion(programme: Programme): Region {
  return getUniversity(programme.universityId).region;
}

export function programmesInCountry(country: string) {
  return programmes.filter((p) => getUniversity(p.universityId).country === country);
}

type FeeRanges = { tuitionEu: [number, number]; tuitionNonEu: [number, number] };

/** The country's usual fees, widened to hold every fee we list there, so a page can't contradict its own programmes. */
export function withListedFees<C extends FeeRanges & { name: string }>(country: C): C {
  const listed = programmesInCountry(country.name).flatMap((p) => p.tuitionEurPerYear ?? []);
  const rounded = (n: number, to: typeof Math.floor) => (n < 1000 ? n : to(n / 100) * 100);
  const low = Math.min(country.tuitionEu[0], ...listed.map((n) => rounded(n, Math.floor)));
  const high = Math.max(country.tuitionEu[1], ...listed.map((n) => rounded(n, Math.ceil)));
  // Nobody from outside the EU pays less than an EU citizen; in some countries everyone pays the same.
  const samePrice = String(country.tuitionEu) === String(country.tuitionNonEu);
  return { ...country, tuitionEu: [low, high], tuitionNonEu: [samePrice ? low : country.tuitionNonEu[0], Math.max(high, country.tuitionNonEu[1])] };
}
