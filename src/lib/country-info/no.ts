import type { CountryInfo } from "@/lib/country-info";

export const info: CountryInfo[] = [
  {
    facts: {
      id: "norway",
      name: "Norway",
      region: "europe",
      euEea: true,
      instructionLanguages: [
        "Norwegian",
        "English"
      ],
      englishTaughtBachelors: "few",
      tuitionEu: [
        0,
        12500
      ],
      tuitionNonEu: [
        12000,
        20000
      ],
      livingCostMonthly: [
        1300,
        1600
      ],
      mainRoutes: [
        "eu-direct"
      ],
      applicationWindow: "From November to mid-April; NHH in Bergen closes on 15 February",
      keyFacts: [
        "No tuition for EU citizens at public universities; private schools such as BI and Kristiania charge about €10,500–12,500 a year",
        "The Bulgarian diploma meets the general entrance requirement without a year at university",
        "Few bachelor's degrees are in English, but there are many English-taught master's degrees"
      ],
      difficulty: "competitive",
      sourceUrl: "https://studyinnorway.no/cost-and-requirements",
      lastVerified: "2026-12-25",
      status: "needs-review"
    },
    costs: {
      rent: 600,
      food: 400,
      transport: 60,
      other: 340,
      source: "https://studyinnorway.no/cost-and-requirements"
    },
    flight: 250,
    documents: {
      country: "Norway",
      summary: "Upload school-issued transcripts and your diploma to the university portal; the national GSU list says which diplomas count.",
      atApplication: [
        "scan",
        "translation"
      ],
      afterOffer: [],
      translationInto: "English",
      notes: [
        "For NHH, documents must be stamped and signed by the school; screenshots do not count.",
        "Ask each university whether it needs an English translation of the Bulgarian documents."
      ],
      source: "https://hkdir.no/en/foreign-education/lists-and-databases/higher-education-entrance-qualification-gsu",
      lastVerified: "2026-12-25",
      status: "needs-review"
    },
    departure: [
      {
        id: "budget-no",
        stage: "money",
        title: "Plan your monthly budget",
        detail: "The official student estimate is about 15,500 NOK a month for 2026/27, so look for student housing as soon as you accept.",
        href: "https://studyinnorway.no/cost-and-requirements"
      },
      {
        id: "police-no",
        stage: "arrive",
        title: "Register with the police",
        detail: "EU citizens who study in Norway for more than three months have to register.",
        href: "https://www.udi.no/en/want-to-apply/residence-under-the-eueeu-regulations/student-who-are-eueea-national/"
      }
    ]
  },
  {
    facts: {
      id: "estonia",
      name: "Estonia",
      region: "europe",
      euEea: true,
      instructionLanguages: [
        "Estonian",
        "English"
      ],
      englishTaughtBachelors: "some",
      tuitionEu: [
        0,
        13200
      ],
      tuitionNonEu: [
        4200,
        13200
      ],
      livingCostMonthly: [
        500,
        900
      ],
      mainRoutes: [
        "eu-direct"
      ],
      applicationWindow: "From November to June: 1 March at Tallinn University, 15 April at Tartu and 1 June at TalTech for 2027 entry",
      keyFacts: [
        "Engineering and IT at TalTech are free for EU citizens; other English-taught bachelor's degrees cost about €4,200–8,700 a year",
        "Universities use the DreamApply portal, often with a fee of about €100",
        "Most programmes choose students with an online test, a motivation letter or an interview"
      ],
      difficulty: "competitive",
      sourceUrl: "https://www.studyinestonia.ee/",
      lastVerified: "2026-12-25",
      status: "needs-review"
    },
    costs: {
      rent: 300,
      food: 300,
      transport: 10,
      other: 120,
      source: "https://www.studyinestonia.ee/living/living-costs"
    },
    flight: 200,
    documents: {
      country: "Estonia",
      summary: "Upload scans and English translations to DreamApply; after an offer the university checks certified copies.",
      atApplication: [
        "scan",
        "translation"
      ],
      afterOffer: [
        "certified-copy"
      ],
      translationInto: "English or Estonian",
      notes: [
        "At TalTech, the Estonian recognition centre checks your school documents, which can take up to a month.",
        "Tartu accepts current grades if you finish school in the spring; the diploma follows by the end of July."
      ],
      source: "https://ut.ee/en/content/country-specific-requirements",
      lastVerified: "2026-12-25",
      status: "needs-review"
    },
    departure: [
      {
        id: "residence-ee",
        stage: "arrive",
        title: "Register your address and get an ID card",
        detail: "EU citizens register their residence within three months and then apply for the Estonian ID card within one month.",
        href: "https://www.studyinestonia.ee/visa-and-residence-permit"
      },
      {
        id: "housing-ee",
        stage: "money",
        title: "Apply for a dormitory early",
        detail: "Dormitories cost about €150–350 a month and private flats about €350–750.",
        href: "https://www.studyinestonia.ee/living/living-costs"
      }
    ]
  },
  {
    facts: {
      id: "latvia",
      name: "Latvia",
      region: "europe",
      euEea: true,
      instructionLanguages: [
        "Latvian",
        "English"
      ],
      englishTaughtBachelors: "some",
      tuitionEu: [
        3300,
        17500
      ],
      tuitionNonEu: [
        3300,
        17500
      ],
      livingCostMonthly: [
        450,
        700
      ],
      mainRoutes: [
        "eu-direct"
      ],
      applicationWindow: "From December to July; 1 July 2027 for EU applicants at Rīga Stradiņš University",
      keyFacts: [
        "You can study Medicine and Dentistry in English for about €13,000–17,500 a year",
        "Business and computing degrees in English cost about €3,300–4,000 a year for EU citizens",
        "Your English grade from school can replace a language test if it shows level B2"
      ],
      difficulty: "accessible",
      sourceUrl: "https://www.studyinlatvia.lv/",
      lastVerified: "2026-12-25",
      status: "needs-review"
    },
    costs: {
      rent: 200,
      food: 220,
      transport: 15,
      other: 130,
      source: "https://www.studyinlatvia.lv/latvia/live"
    },
    flight: 200,
    documents: {
      country: "Latvia",
      summary: "Upload scans with English translations; the university then sends your diploma to the Latvian recognition centre.",
      atApplication: [
        "scan",
        "translation"
      ],
      afterOffer: [
        "recognition"
      ],
      translationInto: "English",
      notes: [
        "Recognition usually takes about one month.",
        "At the University of Latvia the recognition fee is €54.60."
      ],
      source: "https://www.studyinlatvia.lv/admission/entrance-requirements/recognition-of-diploma",
      lastVerified: "2026-12-25",
      status: "needs-review"
    },
    departure: [
      {
        id: "housing-lv",
        stage: "money",
        title: "Ask the university for a dormitory place",
        detail: "Dormitories cost about €70–120 a month and a shared flat about €100–200.",
        href: "https://www.studyinlatvia.lv/latvia/live"
      },
      {
        id: "ocma-lv",
        stage: "arrive",
        title: "Register with the migration office (OCMA)",
        detail: "Students who plan to stay more than one year apply for an EU registration card. Bring proof of enrolment and health cover.",
        href: "https://www.pmlp.gov.lv/en/what-residence-documents-are-issued-union-citizens-and-their-family-members"
      }
    ]
  }
];
