// Words a Bulgarian applicant meets on the way and may not know. The "i"
// buttons and the word list on /nextsteps both read from here. Texts are
// English keys; Bulgarian is in src/i18n/bg/process.ts.

export type Term = {
  id: string;
  label: string;
  text: string;
  /** How it appears in our texts, per language. The first match in a sentence gets the button. */
  match: { en: RegExp; bg: RegExp };
  source?: string;
  group: "bulgaria" | "documents" | "abroad" | "money";
  /** Every Bulgarian pupil knows it: listed in the glossary, no hint in the text. */
  everydayInBulgarian?: boolean;
};

/** JavaScript's \b only knows Latin letters. */
const word = (body: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${body})(?![\\p{L}\\p{N}])`, "iu");

export const terms: Term[] = [
  // Bulgaria
  {
    id: "score",
    label: "Admission score",
    text: "The number a Bulgarian university ranks you by. It adds up exam or matura grades and diploma grades, each multiplied by its own weight. The formula differs by university and speciality, so scores from two universities can't be compared.",
    match: { en: word("admission score|your score"), bg: word("бал(?:а|ът|ове)?") },
    group: "bulgaria",
  },
  {
    id: "matura",
    everydayInBulgarian: true,
    label: "State matura",
    text: "The national exams at the end of 12th grade. Two are compulsory: Bulgarian Language and Literature, and one of your choice. In a vocational school the second is the exam for your profession. Universities can count the grades instead of their own exam.",
    match: { en: word("maturas?"), bg: word("матур(?:а|и|ата|ите)|ДЗИ") },
    group: "bulgaria",
  },
  {
    id: "first-stage",
    label: "First-stage certificate",
    text: "A separate document you get after 10th grade, with your grades from grades 8 to 10. Bulgarian universities and Sweden ask for it together with the diploma. If you lost it, your school can issue a duplicate.",
    match: { en: word("certificate for the first stage of upper secondary school"), bg: word("удостоверение(?:то)? за (?:завършен )?първи гимназиален етап") },
    group: "bulgaria",
  },
  {
    id: "ranking",
    label: "Ranking",
    text: "The university sorts everyone by score and gives out the places. There are several rankings, because some people don't take their place. In each one you get at most one speciality: the highest on your list that your score reaches.",
    match: { en: word("rankings?"), bg: word("класиран(?:е|ето|ия|ията)") },
    group: "bulgaria",
  },
  // Documents
  {
    id: "apostille",
    label: "Apostille",
    text: "A stamp or electronic certificate that proves a document is real. In Bulgaria the National Centre for Information and Documentation issues it for diplomas. Many EU universities don't need it. Pay for one only when the official page asks.",
    match: { en: word("apostilles?|apostilled"), bg: word("апостил(?:а|ът|и)?") },
    source: "https://apostille.bg",
    group: "documents",
  },
  {
    id: "certified-translation",
    label: "Certified translation",
    text: "A translation made by an agency, where the Ministry of Foreign Affairs certifies the translator's signature. This is what people in Bulgaria call a \"legalised translation\". A plain translation with only the agency's stamp is cheaper, and many universities accept it.",
    match: { en: word("certified translations?|translations? certified|Foreign Ministry"), bg: word("легализиран(?:и)? превод(?:и)?|заверен(?:и)? превод(?:и)?|Министерството на външните работи|Външно министерство") },
    group: "documents",
  },
  {
    id: "sworn-translation",
    label: "Sworn translation",
    text: "A translation by a translator who has taken an oath before a court or ministry in that country. Bulgaria doesn't have sworn translators of this kind, so ask the university whether a Bulgarian certified translation is enough or you need a translator from their country.",
    match: { en: word("sworn (?:\\w+ )?translations?|sworn translators?"), bg: word("заклет(?:и)? превод(?:и|ач|ачи)?") },
    group: "documents",
  },
  {
    id: "recognition",
    label: "Recognition of your diploma",
    text: "An official decision that your Bulgarian diploma equals the local one. In most EU countries the university does this itself while it reads your application. In a few you ask a national office.",
    match: { en: word("recogni[sz]ed|recognition|nostrification"), bg: word("признаван(?:е|ето)|признат(?:а|о)?|нострификация") },
    group: "documents",
  },
  {
    id: "cimea",
    label: "CIMEA statement",
    text: "A document from the Italian information centre CIMEA that says what your diploma equals in Italy. You order it online, and many universities accept it instead of a Declaration of Value.",
    match: { en: word("CIMEA(?: statement)?"), bg: word("CIMEA") },
    source: "https://www.cimea.it/EN/",
    group: "documents",
  },
  {
    id: "declaration-of-value",
    label: "Declaration of Value",
    text: "A document from the Italian embassy in Sofia that describes your diploma for an Italian university (Dichiarazione di Valore). Get it only if the university doesn't accept a CIMEA statement.",
    match: { en: word("Declaration of Value"), bg: word("Declaration of Value|декларация за стойност") },
    group: "documents",
  },
  // Abroad
  {
    id: "numerus-fixus",
    label: "Numerus fixus",
    text: "A Dutch programme with a limited number of places. You apply by 15 January, take part in a selection and get a ranking number on 15 April. Programmes without it take everyone who meets the requirements.",
    match: { en: word("numerus fixus"), bg: word("numerus fixus") },
    source: "https://www.studyinnl.org/plan-your-stay/how-to-apply",
    group: "abroad",
  },
  {
    id: "numerus-clausus",
    label: "Numerus clausus (NC)",
    text: "A German programme with more applicants than places. The best grades get in first. The NC you see online is last year's cut-off, not a minimum for this year.",
    match: { en: word("numerus clausus"), bg: word("numerus clausus") },
    group: "abroad",
  },
  {
    id: "digid",
    label: "DigiD and MitID",
    text: "Digital identities for people who live in the Netherlands (DigiD) and Denmark (MitID). You can't get one from Bulgaria and don't need it: both systems have a way in without it.",
    match: { en: word("DigiD|MitID"), bg: word("DigiD|MitID") },
    group: "abroad",
  },
  {
    id: "matching",
    label: "Study choice check (matching)",
    text: "A short activity where a Dutch university sees whether the programme suits you. It usually ends with advice, not a refusal, but at some universities you lose your place if you don't take part.",
    match: { en: word("study choice check(?: \\(matching\\))?"), bg: word("matching") },
    group: "abroad",
  },
  {
    id: "personal-statement",
    label: "Personal statement",
    text: "Your text in the UCAS application: three answers about why you want the subject and how you have prepared for it. All five universities read the same text, so don't name any of them.",
    match: { en: word("personal statement"), bg: word("personal statement|лично есе") },
    group: "abroad",
  },
  {
    id: "reference",
    label: "Reference",
    text: "A short text about you by a teacher or someone else who knows your schoolwork, with the grades they expect you to get. It goes straight to UCAS. You don't write it, and family and friends can't.",
    match: { en: word("reference"), bg: word("препоръка(?:та)?") },
    source: "https://www.ucas.com/applying/applying-university/how-get-ucas-reference",
    group: "abroad",
  },
  {
    id: "predicted-grades",
    label: "Predicted grades",
    text: "The matura and diploma grades your teacher expects you to get. UK universities make offers based on them. Your teacher should be realistic, because the offer asks you to reach real grades.",
    match: { en: word("predicted grades"), bg: word("очаквани(?:те)? оценки") },
    group: "abroad",
  },
  {
    id: "buzzword",
    label: "UCAS buzzword",
    text: "A code word that links your application to a school registered with UCAS. If your school doesn't have one, choose to apply as an independent applicant. That's normal for applicants from abroad.",
    match: { en: word("buzzword"), bg: word("buzzword") },
    group: "abroad",
  },
  {
    id: "firm-insurance",
    label: "Firm and insurance choice",
    text: "Firm is the UK offer you want most. Insurance is your plan B, so it should ask for lower grades. If you reach the firm offer's grades you go there, and the insurance place falls away.",
    match: { en: word("firm (?:and an insurance )?(?:place|choice)|insurance (?:place|choice)"), bg: word("firm|insurance") },
    source: "https://www.ucas.com/replies",
    group: "abroad",
  },
  {
    id: "conditional",
    label: "Conditional offer",
    text: "The university wants you, if you reach the grades or language score written in the offer. The place is yours only once you send proof. An unconditional offer has no such conditions.",
    match: { en: word("conditional(?: offer)?|meet the conditions"), bg: word("условн(?:о|а|и)(?: предложени(?:е|я))?|условията") },
    group: "abroad",
  },
  {
    id: "uni-assist",
    label: "uni-assist",
    text: "A service that checks foreign diplomas for many German universities. It doesn't decide who gets in. It only says whether your documents are complete and turns your average into a German grade.",
    match: { en: word("uni-assist"), bg: word("uni-assist") },
    source: "https://www.uni-assist.de/en/",
    group: "abroad",
  },
  {
    id: "vpd",
    label: "VPD",
    text: "The certificate uni-assist gives you after it checks your diploma (Vorprüfungsdokumentation). Some universities want it with your application, so order it weeks before their deadline.",
    match: { en: word("VPD"), bg: word("VPD") },
    group: "abroad",
  },
  {
    id: "testdaf",
    label: "TestDaF and DSH",
    text: "German exams for university. You can take TestDaF in Bulgaria. DSH is held at the German universities themselves. For most degrees in German you need TestDaF 4 in every part or DSH-2.",
    match: { en: word("TestDaF|DSH"), bg: word("TestDaF|DSH") },
    group: "abroad",
  },
  {
    id: "aptitude",
    label: "Aptitude assessment (Eignungsverfahren)",
    text: "An extra selection at some German universities, for example TU Munich. They score your grades and documents, and may invite you to an interview or test.",
    match: { en: word("aptitude assessment"), bg: word("Eignungsverfahren") },
    group: "abroad",
  },
  {
    id: "quota-2",
    label: "Quota 1 and quota 2",
    text: "Two ways into Danish universities. Quota 1 looks only at your average grade. Quota 2 also looks at your motivation, activities or a test. With a Bulgarian diploma you apply by 15 March and can be considered in both.",
    match: { en: word("quota(?: [12])?"), bg: word("квота(?: [12])?") },
    source: "https://studyindenmark.dk/study-options/how-to-apply",
    group: "abroad",
  },
  {
    id: "toefl-sat",
    label: "SAT and ACT",
    text: "American school tests in maths and English. Outside the US you need them mostly for Finland, Bocconi and a few others. You sign up online and take them at a test centre.",
    match: { en: word("SAT(?: or ACT)?"), bg: word("SAT(?: или ACT)?") },
    group: "abroad",
  },
  {
    id: "tolc",
    label: "TOLC and IMAT",
    text: "Italian admission tests. TOLC is for engineering, economics and other subjects, and you can take it several times. IMAT is for medicine in English and has one date a year.",
    match: { en: word("TOLC|IMAT"), bg: word("TOLC|IMAT") },
    group: "abroad",
  },
  {
    id: "unedasiss",
    label: "UNEDasiss",
    text: "The Spanish service that turns your matura marks into a Spanish admission grade from 5 to 10. Your school average doesn't count for it. You can add subject exams (PCE) to raise it up to 14.",
    match: { en: word("UNEDasiss"), bg: word("UNEDasiss") },
    source: "https://unedasiss.uned.es/home",
    group: "abroad",
  },
  {
    id: "cas",
    label: "CAS",
    text: "A number the UK university gives you once your place is confirmed. You can't apply for the Student visa without it.",
    match: { en: word("CAS"), bg: word("CAS") },
    source: "https://www.gov.uk/student-visa",
    group: "abroad",
  },
  // Money
  {
    id: "health-surcharge",
    label: "Health surcharge (IHS)",
    text: "A yearly fee you pay together with the UK visa, for every year of the visa at once. It gives you access to the public health service, the NHS.",
    match: { en: word("health surcharge"), bg: word("здравна(?:та)? такса(?: \\(IHS\\))?") },
    source: "https://www.gov.uk/healthcare-immigration-application",
    group: "money",
  },
  {
    id: "isee",
    label: "ISEE parificato",
    text: "A calculation of your family's income and property for students from abroad. It decides your fee at a public Italian university and whether you get the regional scholarship. An office in Italy (CAF) makes it from translated income documents.",
    match: { en: word("ISEE(?: parificato)?"), bg: word("ISEE(?: parificato)?") },
    group: "money",
  },
  {
    id: "semester-contribution",
    label: "Semester contribution",
    text: "What you pay each semester at a German public university even when there is no tuition fee. It covers student services and often a public transport ticket.",
    match: { en: word("semester contribution"), bg: word("семестриалн(?:а|ата) вноска") },
    group: "money",
  },
  {
    id: "ehic",
    label: "European Health Insurance Card (EHIC)",
    text: "A free card from the Bulgarian health insurance fund. It covers necessary treatment in the EU while you're insured in Bulgaria. It doesn't cover private doctors or a flight home.",
    match: { en: word("European Health Insurance Card|EHIC"), bg: word("Европейска(?:та)? здравноосигурителна карта|ЕЗОК") },
    source: "https://www.nhif.bg/",
    group: "money",
  },
];

export type TermMatch = { term: Term; index: number; length: number };

/** The first place each term appears in a text, in reading order and without overlaps. */
export function findTerms(text: string, locale: string, limit = 3, skip: string[] = []): TermMatch[] {
  const found = terms.flatMap((term): TermMatch[] => {
    if (skip.includes(term.id) || (locale === "bg" && term.everydayInBulgarian)) return [];
    const m = term.match[locale === "bg" ? "bg" : "en"].exec(text);
    return m ? [{ term, index: m.index, length: m[0].length }] : [];
  });
  found.sort((a, b) => a.index - b.index || b.length - a.length);
  const out: TermMatch[] = [];
  for (const f of found) {
    const last = out.at(-1);
    if (!last || f.index >= last.index + last.length) out.push(f);
  }
  return out.slice(0, limit);
}

/** For a list of texts: the terms each one shouldn't explain again, because an earlier text already does. */
export function alreadyExplained(texts: string[], locale: string): string[][] {
  const seen: string[] = [];
  return texts.map((text) => {
    const before = [...seen];
    for (const m of findTerms(text, locale, 3, before)) seen.push(m.term.id);
    return before;
  });
}
