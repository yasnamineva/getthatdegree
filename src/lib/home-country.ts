// The country a student applies from: what its school grades, exams and laws
// look like. Only Bulgaria is in use. Romania is here so its values are known
// and tested; see ../docs/romania-plan.md for what must happen before it opens.

export type HomeCountryId = "bulgaria" | "romania";

export type GradeScale = {
  /** Lowest grade a school can give. */
  min: number;
  /** Lowest passing grade in one subject. */
  pass: number;
  max: number;
};

/** A scale whose official descriptors we know: the lowest average for each. */
export type BandedGradeScale = GradeScale & { bands: { excellent: number; veryGood: number; good: number } };

export type HomeCountry = {
  id: HomeCountryId;
  status: "active" | "planned";
  name: string;
  nationality: string;
  /** Lower-case start shared by the ways a student may type it, e.g. "Bulgaria" and "Bulgarian". */
  nationalityPrefix: string;
  /** Main school language, as named in programme records. */
  language: string;
  euMember: boolean;
  /** Age from which a child can agree to online data processing alone (GDPR Article 8). */
  digitalConsentAge: number;
  gradeScale: GradeScale;
  /** `month` is the usual month of the written exams, 1 to 12. */
  finalExam: { name: string; month: number };
  /** Opening hours are left out on purpose: check them on `url` before showing them. */
  childHelpline: { number: string; url: string };
  /** Recognises foreign diplomas when a graduate comes home. */
  recognitionBody: { name: string; url: string };
};

const bulgaria = {
  id: "bulgaria",
  status: "active",
  name: "Bulgaria",
  nationality: "Bulgarian",
  nationalityPrefix: "bulgar",
  language: "Bulgarian",
  euMember: true,
  digitalConsentAge: 14,
  gradeScale: { min: 2, pass: 3, max: 6, bands: { excellent: 5.5, veryGood: 4.5, good: 3.5 } },
  finalExam: { name: "State Matura", month: 5 },
  childHelpline: { number: "116 111", url: "https://sacp.government.bg" },
  recognitionBody: { name: "NACID", url: "https://nacid.bg" },
} as const satisfies HomeCountry & { gradeScale: BandedGradeScale };

/** Checked on 24 December 2026. */
const romania = {
  id: "romania",
  status: "planned",
  name: "Romania",
  nationality: "Romanian",
  nationalityPrefix: "romania",
  language: "Romanian",
  euMember: true,
  // The GDPR default. Law 190/2018, which applies the GDPR in Romania, sets no other age.
  // https://eur-lex.europa.eu/eli/reg/2016/679/oj (Article 8)
  // https://www.dataprotection.ro/servlet/ViewDocument?id=1520 (Law 190/2018, full text)
  digitalConsentAge: 16,
  // Grades 1 to 10, and at least 5 to pass a subject. No official "excellent / good" bands found, so none here.
  // https://eurydice.eacea.ec.europa.eu/ro/eurypedia/romania/evaluarea-invatamantul-secundar-superior
  gradeScale: { min: 1, pass: 5, max: 10 },
  // The diploma needs at least 5 in every written exam AND an average of at least 6: https://www.edu.ro/node/8768
  // Written exams on 14 to 18 June 2027: https://edu.ro/sites/default/files/2026-08/PO_organizare_bacalaureat_calendar_2027.pdf
  // (the ministry's draft, not opened by us; the dates were read in press reports of the published order).
  finalExam: { name: "Bacalaureat", month: 6 },
  childHelpline: { number: "116 111", url: "https://www.telefonulcopilului.ro" },
  recognitionBody: { name: "CNRED", url: "https://www.edu.ro/en/node/111" },
} as const satisfies HomeCountry;

export const homeCountries = { bulgaria, romania };

/** The one country the product serves today. */
export const homeCountry = homeCountries.bulgaria;
