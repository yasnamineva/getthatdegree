// Document guidance (M9, instructions §5.6). What a programme asks for comes
// only from its sourced record. The country rules below are general
// orientation, labelled as such: the university's own instructions always win.

import { countryInfo } from "@/lib/country-info";
import { getProgramme } from "@/lib/catalog";
import type { RequirementRecord } from "@/lib/evidence";
import type { DocumentStatus, StudentState } from "@/lib/student-state";
import type { Programme, VerificationStatus } from "@/lib/types";

export type DocumentTypeId =
  | "passport"
  | "diploma"
  | "transcript"
  | "interim"
  | "matura"
  | "language"
  | "cv"
  | "letter"
  | "references"
  | "portfolio";

/** How a document must be presented. Ordered from least to most work. */
export type DocumentForm = "scan" | "certified-copy" | "translation" | "sworn-translation" | "apostille" | "recognition";

export const formLabels: Record<DocumentForm, { label: string; detail: string }> = {
  scan: { label: "Scan", detail: "A clear PDF upload of the original." },
  "certified-copy": { label: "Certified copy", detail: "A copy certified as true by a notary or the issuing school." },
  translation: { label: "Translation", detail: "A translation by an agency, with its stamp. Check whether the university wants it certified as well." },
  "sworn-translation": { label: "Certified or sworn translation", detail: "Certified by the Bulgarian Ministry of Foreign Affairs, or made by a sworn translator in the country where you'll study. Ask the university which one it means." },
  apostille: { label: "Apostille", detail: "Proves that the document is real. For diplomas it is issued by the National Centre for Information and Documentation. Many EU universities don't ask for it." },
  recognition: { label: "Recognition", detail: "A decision that your diploma equals the local one. Often the university does it for you." },
};

export const documentTypes: Record<DocumentTypeId, { label: string; note: string }> = {
  passport: { label: "Passport or ID card", note: "Only when the university asks for it. Never upload it here: use the official portal." },
  interim: { label: "Interim transcript", note: "Grades so far, from your school, for applications before you graduate." },
  transcript: { label: "School transcript", note: "Your official list of grades. After you graduate, this is the diploma supplement." },
  diploma: { label: "Secondary-school diploma", note: "Issued after the Matura exams, usually in June–July." },
  matura: { label: "State Matura results", note: "Some universities ask for the separate Matura certificate." },
  language: { label: "Language certificate", note: "IELTS, TOEFL, Cambridge or the local-language test." },
  cv: { label: "CV", note: "Build it in the Writing Studio." },
  letter: { label: "Motivation letter or personal statement", note: "Draft it in the Writing Studio." },
  references: { label: "Recommendation letters", note: "Ask teachers at least a month before the deadline." },
  portfolio: { label: "Portfolio", note: "For art, design and architecture programmes." },
};

export type CountryDocRules = {
  country: string;
  summary: string;
  /** Form of school documents (diploma, transcript) at application. */
  atApplication: DocumentForm[];
  /** Extra steps after an offer, typically before enrolment. */
  afterOffer: DocumentForm[];
  translationInto: string;
  notes: string[];
  source: string;
  lastVerified: string;
  status: VerificationStatus;
};

const reviewed = { lastVerified: "2026-10-30", status: "needs-review" as const };
/** Read again on the official pages for the diploma translation page. */
const recent = { lastVerified: "2026-12-29", status: "needs-review" as const };

export const countryRules: CountryDocRules[] = [
  {
    country: "Bulgaria",
    summary: "Your original diploma, a copy and your ID card. If you finished school in 2022 or later, also the certificate for the first stage of upper secondary school (after 10th grade).",
    atApplication: ["scan"],
    afterOffer: [],
    translationInto: "Not needed",
    notes: ["Many universities check your diploma in the state register, but you still bring the original to enrol.", "English-taught programmes may ask for an English certificate."],
    source: "https://www.mon.bg",
    ...recent,
  },
  {
    country: "Netherlands",
    summary: "Scans at application; certified copies and possibly official translations once admitted.",
    atApplication: ["scan", "translation"],
    afterOffer: ["certified-copy"],
    translationInto: "English or Dutch",
    notes: ["Studielink first, then each university's own portal for uploads.", "EU documents normally don't need an apostille."],
    source: "https://www.studyinnl.org",
    ...reviewed,
  },
  {
    country: "Germany",
    summary: "The original in Bulgarian and a translation into German or English. For uni-assist, a translation made in Bulgaria must be certified by the Bulgarian Ministry of Foreign Affairs.",
    atApplication: ["scan", "sworn-translation"],
    afterOffer: [],
    translationInto: "German or English",
    notes: ["You upload scans. Keep the originals: the university checks them when you enrol.", "If you didn't study full-time in a day school, uni-assist asks for extra confirmations from your school."],
    source: "https://www.uni-assist.de/en/tools/info-country-by-country/details-country/country/bg/",
    ...recent,
  },
  {
    country: "Austria",
    summary: "The original and an official translation into German or English. Bulgarian documents don't need an apostille, because the two countries have an agreement.",
    atApplication: ["scan", "sworn-translation"],
    afterOffer: [],
    translationInto: "German or English",
    notes: ["FHWien wants a court-certified translator. Ask whether a Bulgarian certified translation is enough."],
    source: "https://www.fh-wien.ac.at/en/study/application/translation-legalization/",
    ...recent,
  },
  {
    country: "Denmark",
    summary: "Scans uploaded to optagelse.dk with English translations.",
    atApplication: ["scan", "translation"],
    afterOffer: [],
    translationInto: "English or Danish",
    notes: ["Grades are converted by the university; keep your diploma supplement ready."],
    source: "https://studyindenmark.dk",
    ...reviewed,
  },
  {
    country: "United Kingdom",
    summary: "You type your grades into UCAS yourself. After that the university asks for scans of your diploma or grades with an English translation.",
    atApplication: ["scan"],
    afterOffer: ["translation"],
    translationInto: "English",
    notes: ["A teacher sends the reference and your predicted grades.", "The final diploma and its translation are checked before you get the documents for your visa."],
    source: "https://www.ucas.com/applying/applying-to-university/filling-in-your-ucas-application",
    ...recent,
  },
  {
    country: "Ireland",
    summary: "CAO wants your diploma and matura results with an English translation. It turns your average into points.",
    atApplication: ["scan", "translation"],
    afterOffer: [],
    translationInto: "English",
    notes: ["The final results should reach CAO by 1 August.", "The university checks the originals when you register."],
    source: "https://www.cao.ie/euefta/",
    ...recent,
  },
  {
    country: "Italy",
    summary: "Translated school grades when you apply. To enrol, usually a CIMEA statement or an apostille, and a translation into Italian.",
    atApplication: ["scan", "translation"],
    afterOffer: ["sworn-translation", "recognition"],
    translationInto: "Italian (or English, if accepted)",
    notes: ["Many universities let you choose between a CIMEA statement and other proof, so you don't need all of them.", "As an EU citizen you don't pre-enrol on Universitaly."],
    source: "https://www.universitaly.it",
    ...recent,
  },
  {
    country: "Spain",
    summary: "Public universities want a UNEDasiss accreditation, for which you need a sworn translation into Spanish. Documents from EU countries don't need an apostille.",
    atApplication: ["scan"],
    afterOffer: ["sworn-translation", "recognition"],
    translationInto: "Spanish",
    notes: ["The sworn translator must be on the list of the Spanish Ministry of Foreign Affairs.", "Private universities often accept scans and English translations when you apply."],
    source: "https://www.uned.es/universidad/facultades/en/politicas-sociologia/bienvenida/facultad/tramites-administrativos/convalidacion-estudios-extranjeros.html",
    ...recent,
  },
  {
    country: "France",
    summary: "Scans with translations; sworn translations requested by many universities.",
    atApplication: ["scan", "sworn-translation"],
    afterOffer: ["certified-copy"],
    translationInto: "French (or English for English-taught tracks)",
    notes: ["Parcoursup is used for most first-year bachelor's programmes."],
    source: "https://www.campusfrance.org",
    ...reviewed,
  },
  {
    country: "Belgium",
    summary: "Scans when you apply. KU Leuven accepts documents in Bulgarian without a translation; other universities may ask for one.",
    atApplication: ["scan"],
    afterOffer: ["certified-copy"],
    translationInto: "Dutch, French or English, if asked",
    notes: ["Universities in Brussels and Wallonia that teach in French may ask for an official equivalence of your diploma."],
    source: "https://www.kuleuven.be/english/apply/requested-documents",
    ...recent,
  },
  {
    country: "Sweden",
    summary: "Your diploma and the certificate for the first stage of upper secondary school (after 10th grade), in Bulgarian and with an official translation. You upload them yourself.",
    atApplication: ["scan", "sworn-translation"],
    afterOffer: [],
    translationInto: "English or Swedish",
    notes: ["The translation must be signed and stamped by the agency or translator.", "If your school gives you the documents in English, you don't need a translator."],
    source: "https://universityadmissions.se/en/apply-to-bachelors/provide-application-documents-bachelors/country-instructions/bulgaria",
    ...recent,
  },
  {
    country: "Finland",
    summary: "Joint application via Studyinfo; scans at application, certified copies after admission.",
    atApplication: ["scan", "translation"],
    afterOffer: ["certified-copy"],
    translationInto: "English, Finnish or Swedish",
    notes: [],
    source: "https://studyinfo.fi",
    ...reviewed,
  },
  {
    country: "Czech Republic",
    summary: "Your diploma has to be recognised before you enrol. The university does it itself, and Bulgarian documents don't need an apostille.",
    atApplication: ["scan"],
    afterOffer: ["certified-copy", "sworn-translation", "recognition"],
    translationInto: "Czech (or English)",
    notes: ["CTU in Prague accepts only translations by Czech sworn translators.", "VŠE and Charles University also want a letter from your school that your diploma gives access to university in Bulgaria."],
    source: "https://www.vse.cz/english/study-at-vse/assessing-foreign-education-in-the-admissions-process/",
    ...recent,
  },
  {
    country: "Switzerland",
    summary: "Scans when you apply, and the original diploma when you register. You also need proof that a Bulgarian university has admitted you to the same subject.",
    atApplication: ["scan", "sworn-translation"],
    afterOffer: [],
    translationInto: "German, French, Italian or English",
    notes: ["Only the general-education diploma is accepted, with certain subjects up to 12th grade."],
    source: "https://ethz.ch/en/studies/bachelor/application.html",
    ...recent,
  },
  {
    country: "United States",
    summary: "Your school sends transcripts and a school report; some colleges want a credential evaluation.",
    atApplication: ["scan", "translation"],
    afterOffer: ["recognition"],
    translationInto: "English",
    notes: ["Your class teacher or head teacher can send the school documents in Common App if there is no counsellor.", "WES or ECE evaluations are requested by some colleges."],
    source: "https://www.commonapp.org",
    ...reviewed,
  },
  {
    country: "Canada",
    summary: "Official transcripts with English or French translations; some provinces want evaluations.",
    atApplication: ["scan", "translation"],
    afterOffer: ["certified-copy"],
    translationInto: "English or French",
    notes: [],
    source: "https://www.ouac.on.ca",
    ...reviewed,
  },
  {
    country: "Australia",
    summary: "Certified copies and English translations uploaded with the application.",
    atApplication: ["certified-copy", "translation"],
    afterOffer: [],
    translationInto: "English",
    notes: [],
    source: "https://www.studyaustralia.gov.au",
    ...reviewed,
  },
  ...countryInfo.map((c) => c.documents),
];

export function rulesFor(country: string) {
  return countryRules.find((r) => r.country === country);
}

/** From the school office to papers a foreign university accepts, in the order that avoids paying twice. */
export const bulgarianSteps = [
  { title: "Read what the university wants", detail: "Look for three words on its page: translation, certified and apostille. If the page doesn't mention an apostille, you probably don't need one.", when: "Before you pay for anything" },
  { title: "Get the document from your school", detail: "Before graduation, a certificate with your grades so far. After it, the diploma and the certificate for the first stage of upper secondary school (after 10th grade). Check every name, date and grade.", when: "Certificate in autumn, diploma in June" },
  { title: "Apostille, only if the university asks", detail: "The National Centre for Information and Documentation issues it for diplomas. For diplomas from after 1 January 2007 you can apply online. It takes up to 8 working hours after your payment arrives, longer if they have to check something. Do it before the translation: the translator has to translate the apostille too.", when: "€7.67 on paper, €3.83 electronic" },
  { title: "Translation", detail: "An agency translates the document and puts its stamp on it. Ask for your name spelled exactly as on your ID card.", when: "Usually 1 to 5 working days" },
  { title: "Certification by the Ministry of Foreign Affairs, if asked", detail: "The ministry certifies the translator's signature. The agency does this for you in Sofia. uni-assist in Germany requires it.", when: "Usually up to 4 working days" },
  { title: "Scan everything in colour", detail: "All pages, front and back, in one PDF per document. Keep the originals: most universities check them when you enrol.", when: "Before you upload" },
];

// ---------------------------------------------------------------------------
// Reading document requirements from the records.

const documentPatterns: [DocumentTypeId, RegExp][] = [
  ["portfolio", /portfolio/i],
  ["references", /\b(references?|referees?|recommendations?)\b/i],
  ["cv", /\bCV\b|curriculum vitae|r[ée]sum[ée]\b/i],
  ["letter", /motivation|personal statement|statement of purpose|cover letter/i],
  ["language", /\b(IELTS|TOEFL|language (certificate|test|proficiency)|(English|German) level)\b|proof of (English|German|Dutch|French|Italian|Spanish)/i],
  ["passport", /passport|identity (card|document)|\bID card\b/i],
  ["transcript", /diploma supplement/i],
  ["matura", /matura\b|matriculation/i],
  ["diploma", /diploma|school (qualification|records)|(leaving|graduation|completion) certificate|certificate of secondary/i],
  ["interim", /interim|intermediate transcript|predicted grades|provisional|grades so far|current grades/i],
  ["transcript", /transcript|list of grades|grade (list|report)|school report|report card|school results/i],
];

const schoolPapers = new Set<DocumentTypeId>(["diploma", "transcript", "interim", "matura"]);

/** Papers about the diploma, not the diploma itself. */
const aboutDiploma = /letter that your diploma|compares your diploma/i;

/** Common documents a requirement sentence names; one rule can cover several school papers. Empty when we can't tell. */
export function documentTypesOf(summary: string): DocumentTypeId[] {
  if (aboutDiploma.test(summary)) return [];
  // A "diploma statement" is a form the school fills in before the diploma exists.
  const text = summary.replace(/diploma statement/gi, "school statement");
  const found = documentPatterns.filter(([, pattern]) => pattern.test(text)).map(([id]) => id);
  if (found.length === 0) return [];
  return schoolPapers.has(found[0]) ? [...new Set(found.filter((id) => schoolPapers.has(id)))] : [found[0]];
}

/** Asks for a translation, as opposed to saying none is needed. */
export const mentionsTranslation = (text: string) => /translat/i.test(text) && !/(not|n't) need (a |any )?translat|no translation/i.test(text);

/** True when the rule is about the translation itself, not a document that also needs one. */
export const onlyTranslation = (summary: string) =>
  mentionsTranslation(summary) && (/^(an? |the |all )?(\w+ ){0,5}translations?\b/i.test(summary.trim()) || documentTypesOf(summary).length === 0);

/** Forms the source itself names. An apostille or legalisation is never assumed. */
function formsIn(r: RequirementRecord): DocumentForm[] {
  const text = `${r.summary} ${r.value?.format ?? ""}`;
  const forms: DocumentForm[] = [];
  if (/certified cop|notari[sz]ed cop|attested cop/i.test(text)) forms.push("certified-copy");
  if (/(sworn|certified|official|legali[sz]ed|notari[sz]ed) translation/i.test(text)) forms.push("sworn-translation");
  else if (mentionsTranslation(text)) forms.push("translation");
  if (/apostille/i.test(text)) forms.push("apostille");
  if (/nostrification|statement of comparability|declaration of value|recognition of/i.test(text)) forms.push("recognition");
  return forms;
}

export const documentStatusLabels: Record<DocumentStatus, string> = {
  not_requested: "Not asked for yet",
  needed: "Needed",
  requested_from_school: "Requested from school",
  received: "Received",
  translation_needed: "Translation needed",
  ready_to_upload: "Ready to upload",
  uploaded: "Uploaded",
  accepted: "Accepted",
  rejected_or_incomplete: "Rejected or incomplete",
  not_applicable: "Doesn't apply to me",
};

const readyStatuses = new Set<DocumentStatus>(["ready_to_upload", "uploaded", "accepted", "not_applicable"]);
export const isDocumentReady = (status: DocumentStatus | undefined) => status !== undefined && readyStatuses.has(status);

export type SourcedDocument = { programme: Programme; requirement: RequirementRecord };

export type DocumentNeed = {
  id: DocumentTypeId;
  /** Forms named by the sources. */
  forms: Set<DocumentForm>;
  /** Programmes whose official source lists this document. Empty = commonly asked for, not confirmed. */
  sourced: SourcedDocument[];
  /** Programmes with no confirmed document list, where this document is only a common one. */
  unconfirmed: Programme[];
};

/** Papers most universities ask school-leavers for; shown as general guidance only. */
const commonDocuments: DocumentTypeId[] = ["interim", "transcript"];

/** Documents across all applications and the shortlist. */
export function documentNeeds(state: StudentState) {
  const ids = [...new Set([...state.applications.map((a) => a.programmeId), ...state.shortlist])];
  const progs = ids.map((id) => getProgramme(id)).filter((p): p is Programme => p !== undefined);
  return { programmes: progs, needs: documentNeedsFor(progs, state.details.grade !== undefined && state.details.grade >= 13) };
}

export function documentNeedsFor(progs: Programme[], graduated: boolean): DocumentNeed[] {
  const needs = new Map<DocumentTypeId, DocumentNeed>();
  const need = (id: DocumentTypeId) => {
    const existing = needs.get(id) ?? { id, forms: new Set<DocumentForm>(), sourced: [], unconfirmed: [] };
    needs.set(id, existing);
    return existing;
  };
  for (const programme of progs) {
    const rules = (programme.record?.requirements ?? []).filter((r) => r.status === "sourced" && (r.type === "document" || r.type === "portfolio" || r.type === "language"));
    for (const requirement of rules) {
      const types = requirement.type === "portfolio" || requirement.type === "language" ? [requirement.type] : documentTypesOf(requirement.summary);
      for (const id of types) {
        const n = need(id);
        n.sourced.push({ programme, requirement });
        formsIn(requirement).forEach((f) => n.forms.add(f));
      }
    }
    if (!rules.some((r) => r.type === "document")) {
      for (const id of commonDocuments) need(id === "interim" && graduated ? "diploma" : id).unconfirmed.push(programme);
    }
  }
  const order = Object.keys(documentTypes) as DocumentTypeId[];
  return [...needs.values()].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}
