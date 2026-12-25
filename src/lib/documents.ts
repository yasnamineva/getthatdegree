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
  translation: { label: "Translation", detail: "An English (or local-language) translation; check whether it must be official." },
  "sworn-translation": { label: "Sworn translation", detail: "Made by a translation agency authorised by the Bulgarian Ministry of Foreign Affairs, or by a sworn translator in the destination country." },
  apostille: { label: "Apostille", detail: "Hague Convention certificate confirming the document is genuine. For Bulgarian school documents it follows certification by the regional education office." },
  recognition: { label: "Recognition", detail: "A formal statement of comparability or recognition, e.g. a credential evaluation or nostrification." },
};

export const documentTypes: Record<DocumentTypeId, { label: string; note: string }> = {
  passport: { label: "Passport or ID card", note: "Only when the university asks for it. Never upload it here: use the official portal." },
  interim: { label: "Interim transcript (уверение / справка)", note: "Grades so far, from your school, for applications before you graduate." },
  transcript: { label: "School transcript", note: "Your official list of grades. After you graduate, this is the diploma supplement (приложение)." },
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

export const countryRules: CountryDocRules[] = [
  {
    country: "Bulgaria",
    summary: "Original Bulgarian documents; no translation needed for Bulgarian-taught programmes.",
    atApplication: ["scan"],
    afterOffer: ["certified-copy"],
    translationInto: "Not needed",
    notes: ["English-taught programmes may still ask for an English certificate."],
    source: "https://www.mon.bg",
    ...reviewed,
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
    summary: "Officially certified copies and certified translations, often sent through uni-assist.",
    atApplication: ["certified-copy", "sworn-translation"],
    afterOffer: [],
    translationInto: "German or English",
    notes: ["\"Amtlich beglaubigt\" copies: certified by a notary or German embassy, not just the school.", "uni-assist accepts scans of certified copies for many universities."],
    source: "https://www.uni-assist.de/en/",
    ...reviewed,
  },
  {
    country: "Austria",
    summary: "Certified copies with translations; some universities ask for legalised originals at enrolment.",
    atApplication: ["scan", "sworn-translation"],
    afterOffer: ["certified-copy", "apostille"],
    translationInto: "German or English",
    notes: ["Check whether your university needs an apostille for Bulgarian documents."],
    source: "https://studyinaustria.at",
    ...reviewed,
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
    summary: "Grades are self-reported on UCAS; scans of transcripts and predicted grades from your school.",
    atApplication: ["scan", "translation"],
    afterOffer: ["certified-copy"],
    translationInto: "English",
    notes: ["Your school's reference and predicted grades are part of the UCAS application.", "Original certificates are checked when you meet offer conditions."],
    source: "https://www.ucas.com",
    ...reviewed,
  },
  {
    country: "Ireland",
    summary: "CAO converts EU school-leaving results; scans and translations for direct entry.",
    atApplication: ["scan", "translation"],
    afterOffer: ["certified-copy"],
    translationInto: "English",
    notes: ["CAO has its own scoring for EU qualifications; check the EU applicant guide."],
    source: "https://www.cao.ie",
    ...reviewed,
  },
  {
    country: "Italy",
    summary: "Pre-enrolment via Universitaly, then a CIMEA statement or Declaration of Value plus apostilled, translated diploma.",
    atApplication: ["scan", "translation"],
    afterOffer: ["apostille", "sworn-translation", "recognition"],
    translationInto: "Italian (or English, if accepted)",
    notes: ["A CIMEA statement of comparability can replace the Declaration of Value at many universities."],
    source: "https://www.universitaly.it",
    ...reviewed,
  },
  {
    country: "Spain",
    summary: "Accreditation through UNEDasiss for most public universities; apostille and sworn Spanish translation for recognition.",
    atApplication: ["scan", "apostille", "sworn-translation"],
    afterOffer: ["recognition"],
    translationInto: "Spanish",
    notes: ["Private universities often accept simple scans and English translations."],
    source: "https://unedasiss.uned.es",
    ...reviewed,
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
    summary: "Scans at application; equivalence of the diploma may be required for French-speaking universities.",
    atApplication: ["scan", "translation"],
    afterOffer: ["certified-copy", "recognition"],
    translationInto: "English, Dutch or French",
    notes: ["Flemish universities usually assess EU diplomas themselves."],
    source: "https://www.studyinflanders.be",
    ...reviewed,
  },
  {
    country: "Sweden",
    summary: "Upload to universityadmissions.se; documents must be certified by the school or a notary.",
    atApplication: ["certified-copy", "translation"],
    afterOffer: [],
    translationInto: "English or Swedish",
    notes: ["Follow the country-specific document rules on universityadmissions.se."],
    source: "https://www.universityadmissions.se",
    ...reviewed,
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
    summary: "Recognition of the foreign diploma (nostrification) is often required, even for some English programmes.",
    atApplication: ["scan", "apostille", "sworn-translation"],
    afterOffer: ["recognition"],
    translationInto: "Czech (or English)",
    notes: ["Start nostrification early; it can take weeks."],
    source: "https://www.studyin.cz",
    ...reviewed,
  },
  {
    country: "Switzerland",
    summary: "Certified copies with translations; strict grade and subject requirements for foreign diplomas.",
    atApplication: ["certified-copy", "translation"],
    afterOffer: [],
    translationInto: "German, French, Italian or English",
    notes: ["Check swissuniversities' country list for your diploma's acceptance conditions."],
    source: "https://www.swissuniversities.ch",
    ...reviewed,
  },
  {
    country: "United States",
    summary: "Your school sends transcripts and a school report; some colleges want a credential evaluation.",
    atApplication: ["scan", "translation"],
    afterOffer: ["recognition"],
    translationInto: "English",
    notes: ["Your counsellor submits documents through Common App.", "WES or ECE evaluations are requested by some colleges."],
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

/** The Bulgarian path from school papers to documents a foreign university accepts. */
export const bulgarianSteps = [
  { title: "Ask your school for an interim transcript", detail: "An уверение or справка with grades from grades 8–11 (or 9–12). Needed for applications before you graduate.", when: "Autumn of grade 12" },
  { title: "Get your diploma after the Matura", detail: "Diploma and supplement are issued once Matura results are in.", when: "June–July of grade 12" },
  { title: "Certification by the regional education office (РУО)", detail: "Confirms the school document before it can be legalised. Rules depend on the document; ask the school.", when: "Right after you receive it" },
  { title: "Apostille", detail: "Issued for education documents in Bulgaria. Only some destinations require it.", when: "If your destination asks" },
  { title: "Sworn translation", detail: "By an agency authorised by the Ministry of Foreign Affairs. Translate after the apostille so the apostille is translated too.", when: "1–2 weeks" },
  { title: "Certified copies", detail: "From a notary, for universities that want paper copies.", when: "As requested" },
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

/** Common documents a requirement sentence names; one rule can cover several school papers. Empty when we can't tell. */
export function documentTypesOf(summary: string): DocumentTypeId[] {
  const found = documentPatterns.filter(([, pattern]) => pattern.test(summary)).map(([id]) => id);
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
  if (/(sworn|certified|official|legali[sz]ed) translation/i.test(text)) forms.push("sworn-translation");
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
