// Pre-departure checklist (M12), like the visa, housing and arrival steps in
// IDP Live, ApplyBoard and Leverage Edu, but written for Bulgarian students.
// Rules change: every item is needs-review and links to an official page.

import { countryInfo } from "@/lib/country-info";
import { getCountryById } from "@/lib/countries";
import type { VerificationStatus } from "@/lib/types";

export type DepartureStage = "secure" | "paperwork" | "money" | "arrive";

export type DepartureItem = {
  id: string;
  stage: DepartureStage;
  title: string;
  detail: string;
  /** Internal path or external URL. */
  href?: string;
};

export const departureMeta = { lastVerified: "2026-11-05", status: "needs-review" as VerificationStatus };

export const stageLabels: Record<DepartureStage, { title: string; when: string }> = {
  secure: { title: "Secure your place", when: "As soon as you accept" },
  paperwork: { title: "Paperwork and visa", when: "2–4 months before" },
  money: { title: "Money, health and housing", when: "1–3 months before" },
  arrive: { title: "Arrival week", when: "First weeks there" },
};

const common: DepartureItem[] = [
  { id: "accept", stage: "secure", title: "Accept the offer and pay any deposit", detail: "Reply by the date in the offer and decline the places you won't take.", href: "/offers" },
  { id: "conditions", stage: "secure", title: "Meet your conditions and send final results", detail: "Send your Matura results and diploma as soon as you have them. Universities set their own deadlines for this.", href: "/offers" },
  { id: "diploma", stage: "paperwork", title: "Get your diploma ready for abroad", detail: "Check whether your country wants a translation, an apostille or recognition. Many EU countries need only a translation, so don't pay for more than that.", href: "/diploma-translation" },
  { id: "id", stage: "paperwork", title: "Check your passport or ID card", detail: "It should be valid for your whole first year. EU destinations accept the Bulgarian ID card." },
  { id: "originals", stage: "paperwork", title: "Pack originals and copies", detail: "Diploma, birth certificate, ID, translations and passport photos. Keep scans in the cloud as well." },
  { id: "card", stage: "money", title: "Set up a card that works abroad", detail: "Use a card without foreign-currency fees until you open a local account." },
  { id: "travel", stage: "money", title: "Book travel for arrival week", detail: "Arrive before the introduction week. Many cities offer pick-up for new international students." },
  { id: "intro", stage: "arrive", title: "Join the introduction week", detail: "Register for the university's introduction programme and collect your student card." },
  { id: "community", stage: "arrive", title: "Find other Bulgarian students", detail: "Most cities have a Bulgarian student society. They're the quickest way to get local tips." },
];

/** Bulgarian health insurance while studying abroad, from the tax agency's published answers. */
const homeInsurance: DepartureItem = {
  id: "home-insurance",
  stage: "money",
  title: "Keep your Bulgarian health insurance in order",
  detail: "The state pays it for full-time students up to 26, abroad too. The National Revenue Agency needs a certificate from your university that shows the study period, translated into Bulgarian. If you work in another EU country, you are insured there instead. Ask the agency how to send the document.",
  href: "https://nra.bg/wps/portal/nra/osiguryavane/zdravno-osiguryavane/studenti/",
};

const ehic: DepartureItem = {
  id: "ehic",
  stage: "money",
  title: "Get your European Health Insurance Card (EHIC)",
  detail: "It's free from your regional health insurance office and covers necessary care in the EU while you stay insured in Bulgaria.",
  href: "https://www.nhif.bg/",
};

/** Country-specific steps, keyed by country id from src/lib/countries.ts. */
const byCountry: Record<string, DepartureItem[]> = {
  netherlands: [
    { id: "housing", stage: "money", title: "Start looking for housing now", detail: "Rooms are scarce in most Dutch student cities. Apply for university housing the day you accept, never pay before seeing a contract, and watch for scams.", href: "https://www.studyinnl.org/plan-your-stay/housing" },
    { id: "bsn", stage: "arrive", title: "Register at the municipality (gemeente)", detail: "Register your address within 5 days of arrival to get your BSN number, which you need for a bank account, a job and healthcare.", href: "https://www.government.nl/topics/personal-data/citizen-service-number-bsn" },
    { id: "insurance-nl", stage: "money", title: "Check health insurance if you'll work", detail: "If you take a paid job, Dutch basic health insurance becomes compulsory, and you may qualify for a healthcare allowance.", href: "https://www.studyinnl.org/plan-your-stay/insurance" },
    { id: "duo", stage: "money", title: "Look at DUO tuition-fee loans", detail: "EU students may qualify for a tuition-fee loan (collegegeldkrediet), and for student finance if they work enough hours.", href: "https://duo.nl/particulier/international-student/" },
  ],
  germany: [
    { id: "insurance-de", stage: "paperwork", title: "Arrange health insurance for enrolment", detail: "You need proof of statutory student health insurance, or an exemption using your EHIC, before you can enrol.", href: "https://www.study-in-germany.de/en/plan-your-studies/requirements/health-insurance/" },
    { id: "enrol-de", stage: "secure", title: "Enrol (Immatrikulation) and pay the semester contribution", detail: "The contribution often includes a public transport ticket.", href: "https://www.study-in-germany.de/" },
    { id: "anmeldung", stage: "arrive", title: "Register your address (Anmeldung)", detail: "Register at the Bürgeramt within 14 days of moving in. You need the landlord's confirmation (Wohnungsgeberbestätigung).", href: "https://www.make-it-in-germany.com/en/living-in-germany/discover-germany/registration" },
  ],
  austria: [
    { id: "meldezettel", stage: "arrive", title: "Register your address (Meldezettel)", detail: "Register within 3 days of moving in.", href: "https://www.oesterreich.gv.at/en/themen/leben_in_oesterreich/wohnen/3/Seite.120220.html" },
    { id: "anmeldebescheinigung", stage: "arrive", title: "Get a registration certificate", detail: "As an EU citizen staying more than 3 months, apply for an Anmeldebescheinigung within 4 months of arrival.", href: "https://www.oesterreich.gv.at/en/" },
  ],
  denmark: [
    { id: "cpr", stage: "arrive", title: "Get your EU residence document and CPR number", detail: "Apply at International Citizen Service. The CPR number gives you a doctor and access to most services.", href: "https://lifeindenmark.borger.dk/" },
    { id: "su", stage: "money", title: "Check if you qualify for SU", detail: "EU students who work enough hours a month may be entitled to Danish student grants (SU).", href: "https://www.su.dk/english" },
  ],
  "united-kingdom": [
    { id: "cas", stage: "paperwork", title: "Get your CAS from the university", detail: "Once you meet your conditions, the university issues a Confirmation of Acceptance for Studies, which you need for the visa.", href: "https://www.gov.uk/student-visa" },
    { id: "visa-uk", stage: "paperwork", title: "Apply for a Student visa", detail: "Bulgarians without settled or pre-settled status need one. It costs £558 from outside the UK, plus the yearly health surcharge, and usually takes up to 3 weeks. Bulgarians normally don't have to send proof of money with the application, but you must have it and may be asked. Under 18 you also need your parents' written consent.", href: "https://www.gov.uk/student-visa" },
    { id: "halls", stage: "money", title: "Apply for university halls", detail: "Halls are often guaranteed for first-years who make the university their firm choice. Check the deadline.", href: "https://www.ucas.com/undergraduate/student-life/accommodation" },
    { id: "finance-uk", stage: "money", title: "Check your fee status and funding", detail: "Without settled or pre-settled status you'll usually pay international fees and won't qualify for UK student loans.", href: "https://www.ukcisa.org.uk/" },
  ],
  ireland: [
    { id: "pps", stage: "arrive", title: "Get a PPS number if you'll work", detail: "You need a Personal Public Service number for a job and some public services.", href: "https://www.gov.ie/en/service/12e6dc-get-a-personal-public-service-pps-number/" },
    { id: "housing-ie", stage: "money", title: "Start looking for housing early", detail: "Student rooms in Dublin and Galway go fast. Never send money before you've seen the room and a contract.", href: "https://www.citizensinformation.ie/" },
  ],
  italy: [
    { id: "codice", stage: "paperwork", title: "Get your codice fiscale", detail: "You need this tax code for enrolment, a rental contract and a bank account. You can apply through the Italian consulate before you leave.", href: "https://www.agenziaentrate.gov.it/portale/web/english" },
    { id: "dsu", stage: "money", title: "Apply for the regional scholarship (DSU)", detail: "Regional bodies give grants, housing and meal discounts based on family income (ISEE parificato). Deadlines are often in the summer.", href: "https://www.universitaly.it/" },
  ],
  spain: [
    { id: "nie", stage: "arrive", title: "Register as an EU resident (NIE certificate)", detail: "If you stay more than 3 months, register at the foreigners' office or police station.", href: "https://www.inclusion.gob.es/" },
  ],
  france: [
    { id: "cvec", stage: "secure", title: "Pay the CVEC student contribution", detail: "Every student pays it before enrolment and gets a certificate to show the university.", href: "https://cvec.etudiant.gouv.fr/" },
    { id: "caf", stage: "money", title: "Apply for housing aid from CAF", detail: "Most students renting a room can get monthly housing aid (APL). Apply as soon as you sign the lease.", href: "https://www.caf.fr/" },
  ],
  belgium: [
    { id: "commune", stage: "arrive", title: "Register at the commune", detail: "Register your address within 8 days of arrival.", href: "https://www.belgium.be/en" },
  ],
  sweden: [
    { id: "personnummer", stage: "arrive", title: "Register with the Swedish Tax Agency", detail: "If you study for at least a year, you can apply for a personal identity number (personnummer), which makes daily life much easier.", href: "https://www.skatteverket.se/servicelankar/otherlanguages/inenglishengelska.4.12815e4f14a62bc048f4edc7.html" },
    { id: "housing-se", stage: "money", title: "Join the housing queues early", detail: "Student housing in Stockholm, Uppsala and Lund is allocated by queue time. Sign up as soon as possible.", href: "https://studyinsweden.se/" },
  ],
  finland: [
    { id: "migri", stage: "arrive", title: "Register your EU right of residence", detail: "If you stay more than 3 months, register with the Finnish Immigration Service (Migri) and the population register.", href: "https://migri.fi/en/eu-citizen" },
  ],
  "czech-republic": [
    { id: "cz-register", stage: "arrive", title: "Report your residence", detail: "EU citizens staying more than 30 days can report their address to the foreign police; it's required for some services.", href: "https://www.mvcr.cz/mvcren/" },
  ],
  switzerland: [
    { id: "permit-ch", stage: "arrive", title: "Apply for a residence permit", detail: "Register with the commune within 14 days of arrival to get your permit.", href: "https://www.sem.admin.ch/" },
    { id: "insurance-ch", stage: "money", title: "Arrange health insurance", detail: "Swiss health insurance is compulsory within 3 months, but students with an EHIC can often get an exemption.", href: "https://www.bag.admin.ch/" },
  ],
  usa: [
    { id: "i20", stage: "paperwork", title: "Get your I-20 and pay the SEVIS fee", detail: "The college sends the I-20 once you've committed and shown funding. Then pay the SEVIS I-901 fee.", href: "https://studyinthestates.dhs.gov/" },
    { id: "f1", stage: "paperwork", title: "Book an F-1 visa interview in Sofia", detail: "Book at the US Embassy as early as possible: summer slots fill up.", href: "https://bg.usembassy.gov/visas/" },
    { id: "health-us", stage: "money", title: "Send immunisation records and buy health cover", detail: "Colleges require vaccination records and usually enrol you in their health plan unless you have equivalent cover." },
  ],
  canada: [
    { id: "permit-ca", stage: "paperwork", title: "Apply for a study permit", detail: "You need your letter of acceptance and, for most programmes, a provincial attestation letter.", href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit.html" },
  ],
  australia: [
    { id: "visa-au", stage: "paperwork", title: "Apply for a Student visa (subclass 500)", detail: "You need your Confirmation of Enrolment (CoE) and Overseas Student Health Cover (OSHC).", href: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500" },
  ],
  bulgaria: [
    { id: "enrol-bg", stage: "secure", title: "Enrol and pay the semester fee", detail: "Bring your diploma and documents to the university by the date in the ranking announcement." },
  ],
  ...Object.fromEntries(countryInfo.map((c) => [c.facts.id, c.departure])),
};

/** The card is valid in the EU, the EEA and Switzerland, so abroad the country list decides. */
const cardWorksIn = (countryId: string) => countryId !== "bulgaria" && (countryId === "switzerland" || getCountryById(countryId)?.euEea === true);

export function departureChecklist(countryId: string): DepartureItem[] {
  const items = countryId === "bulgaria" ? common : [...common, homeInsurance];
  if (cardWorksIn(countryId)) items.push(ehic);
  if (countryId === "bulgaria") return [...common.filter((i) => i.stage === "secure"), ...byCountry.bulgaria];
  return [...items, ...(byCountry[countryId] ?? [])];
}

export const stageOrder: DepartureStage[] = ["secure", "paperwork", "money", "arrive"];
