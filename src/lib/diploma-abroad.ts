// What each country wants done to a Bulgarian school diploma: the data behind
// /diploma-translation. Only countries whose official pages we have read.

export type Need = "no" | "unlisted" | "some" | "usual" | "ask";

export type DiplomaRule = {
  country: string;
  /** Page of this country on our site. */
  countryId: string;
  language: string;
  /** Who may translate, or how it must be certified. */
  translation: string;
  /** `no` = the national service or an agreement settles it. `unlisted` = the universities we read don't list it. `some` = only some universities. */
  apostille: Need;
  apostilleNote: string;
  source: { label: string; url: string };
};

export const apostilleLabels: Record<Need, string> = { no: "Not needed", unlisted: "Usually not asked for", some: "Only at some universities", usual: "Usually asked for", ask: "Ask the university" };

export const diplomaRulesChecked = "2026-12-29";

export const diplomaRules: DiplomaRule[] = [
  {
    country: "Netherlands",
    countryId: "netherlands",
    language: "English or Dutch",
    translation: "An official translation. Eindhoven asks for it together with the original.",
    apostille: "unlisted",
    apostilleNote: "Not on the document lists we read.",
    source: { label: "TU Eindhoven", url: "https://www.tue.nl/en/education/become-a-tue-student/admission-and-enrollment/documents-for-admission" },
  },
  {
    country: "Germany",
    countryId: "germany",
    language: "German or English",
    translation: "Certified by the Bulgarian Ministry of Foreign Affairs. uni-assist refuses other translations made in Bulgaria.",
    apostille: "no",
    apostilleNote: "uni-assist asks for the certified translation, not for an apostille.",
    source: { label: "uni-assist", url: "https://www.uni-assist.de/en/tools/info-country-by-country/details-country/country/bg/" },
  },
  {
    country: "Austria",
    countryId: "austria",
    language: "German or English",
    translation: "An official translation. FHWien wants a court-certified translator.",
    apostille: "no",
    apostilleNote: "Bulgaria and Austria have an agreement that removes it.",
    source: { label: "FHWien der WKW", url: "https://www.fh-wien.ac.at/en/study/application/translation-legalization/" },
  },
  {
    country: "United Kingdom",
    countryId: "united-kingdom",
    language: "English",
    translation: "You enter your grades in UCAS yourself. The university asks for the diploma and a translation later.",
    apostille: "no",
    apostilleNote: "UCAS doesn't ask for one.",
    source: { label: "UCAS", url: "https://www.ucas.com/applying/applying-to-university/filling-in-your-ucas-application" },
  },
  {
    country: "Denmark",
    countryId: "denmark",
    language: "English or Danish",
    translation: "By an authorised translator, uploaded together with the original.",
    apostille: "unlisted",
    apostilleNote: "Not on the document lists we read. Aarhus wants a copy signed and stamped by your school.",
    source: { label: "DTU", url: "https://dtu.dk/english/education/undergraduate/general-engineering/admission-and-deadlines/how-to-apply/required-documentation" },
  },
  {
    country: "Sweden",
    countryId: "sweden",
    language: "English or Swedish",
    translation: "Signed and stamped by the agency or translator. Not needed if your school issues the document in English.",
    apostille: "no",
    apostilleNote: "The page for Bulgaria doesn't ask for one.",
    source: { label: "University Admissions", url: "https://universityadmissions.se/en/apply-to-bachelors/provide-application-documents-bachelors/country-instructions/bulgaria" },
  },
  {
    country: "Finland",
    countryId: "finland",
    language: "English, Finnish or Swedish",
    translation: "An official translation.",
    apostille: "unlisted",
    apostilleNote: "LUT University doesn't list one.",
    source: { label: "LUT University", url: "https://www.lut.fi/en/studies/apply-lut/applying-bachelors-programmes/rolling-admission-bachelors-studies/admission-criteria-eu-eea-applicants" },
  },
  {
    country: "Ireland",
    countryId: "ireland",
    language: "English",
    translation: "A translation of the diploma and of the matura results.",
    apostille: "no",
    apostilleNote: "CAO doesn't ask for one.",
    source: { label: "CAO", url: "https://www.cao.ie/euefta/" },
  },
  {
    country: "Belgium",
    countryId: "belgium",
    language: "Dutch, French or English, if asked",
    translation: "KU Leuven accepts documents in Bulgarian. Other universities may want a translation.",
    apostille: "ask",
    apostilleNote: "We've confirmed the rules only for KU Leuven.",
    source: { label: "KU Leuven", url: "https://www.kuleuven.be/english/apply/requested-documents" },
  },
  {
    country: "Spain",
    countryId: "spain",
    language: "Spanish",
    translation: "By a sworn translator from the list of the Spanish Ministry of Foreign Affairs.",
    apostille: "no",
    apostilleNote: "Documents from EU countries don't need one.",
    source: { label: "UNED", url: "https://www.uned.es/universidad/facultades/en/politicas-sociologia/bienvenida/facultad/tramites-administrativos/convalidacion-estudios-extranjeros.html" },
  },
  {
    country: "Italy",
    countryId: "italy",
    language: "Italian (or English, if accepted)",
    translation: "An official translation when you enrol.",
    apostille: "some",
    apostilleNote: "Luiss lets you choose: a CIMEA statement or an apostille.",
    source: { label: "Luiss", url: "https://www.luiss.it/en/orientation-and-admissions/admission-procedures/admission-bachelors-degree-programmes-and-single-cycle-masters-degree-programme-law/admission-requirements-international-students" },
  },
  {
    country: "Poland",
    countryId: "poland",
    language: "Polish or English",
    translation: "A sworn translation. Wroclaw Medical University wants it in Polish and only from a sworn translator registered in Poland.",
    apostille: "usual",
    apostilleNote: "Asked for by five of the six universities we checked. It goes on the original diploma, before the translation.",
    source: { label: "Jagiellonian University", url: "https://welcome.uj.edu.pl/en/admission/documents/undergraduate" },
  },
  {
    country: "Czech Republic",
    countryId: "czech-republic",
    language: "Czech or English",
    translation: "An official translation, together with a notarised copy. CTU in Prague accepts only Czech sworn translators.",
    apostille: "no",
    apostilleNote: "An agreement with Bulgaria removes it. A notarised copy is enough, but your diploma has to be recognised there.",
    source: { label: "Charles University", url: "https://cuni.cz/UKEN-593-version1-tabulka_overeni_abecedni_seznam_statu_en_2_2025.pdf" },
  },
  {
    country: "Slovakia",
    countryId: "slovakia",
    language: "Slovak",
    translation: "A notarised copy with a translation. For Košice both are done in Slovakia.",
    apostille: "some",
    apostilleNote: "Asked for by the medical faculty in Košice.",
    source: { label: "UPJŠ Košice", url: "https://www.upjs.sk/lekarska-fakulta/en/for-applicants/entrance-examination/" },
  },
  {
    country: "Lithuania",
    countryId: "lithuania",
    language: "English or Lithuanian",
    translation: "An official translation.",
    apostille: "some",
    apostilleNote: "Asked for by the Lithuanian University of Health Sciences. Kaunas Tech says EU documents don't need one.",
    source: { label: "LSMU", url: "https://lsmu.lt/en/admission/admission-process/" },
  },
  {
    country: "Portugal",
    countryId: "portugal",
    language: "Portuguese, Spanish, French or English",
    translation: "Needed only if the document isn't in one of these languages.",
    apostille: "some",
    apostilleNote: "Asked for by Lusófona for the diploma and the exam grades.",
    source: { label: "Universidade Lusófona", url: "https://www.ulusofona.pt/en/applications/bachelor/undergraduate/20-a" },
  },
  {
    country: "Greece",
    countryId: "greece",
    language: "English",
    translation: "Certified, because the document is in Cyrillic.",
    apostille: "some",
    apostilleNote: "For medicine in Athens you need either an apostille or a notarised copy.",
    source: { label: "University of Athens", url: "https://medicen.uoa.gr/application-process/" },
  },
  {
    country: "Hungary",
    countryId: "hungary",
    language: "English",
    translation: "An official translation. ELTE also accepts one made by your school.",
    apostille: "unlisted",
    apostilleNote: "None of the five universities we checked lists one for Bulgarian documents.",
    source: { label: "ELTE", url: "https://www.elte.hu/en/psychology-ba" },
  },
  {
    country: "Romania",
    countryId: "romania",
    language: "Romanian; often English or French too",
    translation: "A notarised translation. Carol Davila in Bucharest accepts only Romanian.",
    apostille: "no",
    apostilleNote: "Romania doesn't ask for one on Bulgarian documents. Your diploma does have to be recognised there.",
    source: { label: "CNRED", url: "https://cnred.edu.ro/lista-statelor-pentru-care-se-solicita-apostilarea-sau-supralegalizarea/" },
  },
  {
    country: "Malta",
    countryId: "malta",
    language: "English",
    translation: "A certified translation, together with certified copies.",
    apostille: "some",
    apostilleNote: "The University of Malta doesn't list one. MCAST may want an apostille on the translation, so ask first.",
    source: { label: "University of Malta", url: "https://www.um.edu.mt/study/admissionsadvice/admissionsfaqs/" },
  },
  {
    country: "Estonia",
    countryId: "estonia",
    language: "English or Estonian",
    translation: "Certified by the school, a sworn translator or a notary.",
    apostille: "unlisted",
    apostilleNote: "Tallinn University doesn't list one.",
    source: { label: "Tallinn University", url: "https://www.tlu.ee/en/requirements-and-procedure-admission-degree-studies" },
  },
];

export const translationSources = {
  apostille: { label: "Administrative register: apostille for education documents", url: "https://iisda.government.bg/adm_services/services/service_provision/82647" },
  apostilleOnline: { label: "apostille.bg", url: "https://apostille.bg" },
};
