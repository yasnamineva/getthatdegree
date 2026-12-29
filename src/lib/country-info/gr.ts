import type { CountryInfo } from "@/lib/country-info";

export const info: CountryInfo[] = [
  {
    "facts": {
      "id": "greece",
      "name": "Greece",
      "region": "europe",
      "euEea": true,
      "instructionLanguages": [
        "Greek",
        "English"
      ],
      "englishTaughtBachelors": "some",
      "tuitionEu": [
        0,
        18000
      ],
      "tuitionNonEu": [
        5000,
        18000
      ],
      "livingCostMonthly": [
        700,
        1200
      ],
      "mainRoutes": [
        "eu-direct"
      ],
      "applicationWindow": "Each English-taught programme sets its own dates, from November to August",
      "keyFacts": [
        "Bachelor’s programmes in Greek at public universities have no tuition fee for EU citizens",
        "English-taught bachelor’s programmes charge tuition and have separate admission",
        "Medicine in English is open at public universities in Thessaloniki and Athens"
      ],
      "difficulty": "competitive",
      "sourceUrl": "https://education.ec.europa.eu/study-in-europe/country-profiles/greece",
      "lastVerified": "2026-12-25",
      "status": "needs-review"
    },
    "costs": {
      "rent": 350,
      "food": 220,
      "transport": 30,
      "other": 100,
      "source": "https://education.ec.europa.eu/study-in-europe/country-profiles/greece"
    },
    "flight": 90,
    "documents": {
      "country": "Greece",
      "summary": "Scans and official English translations when you apply. Many programmes also want an apostille or a notarised copy.",
      "atApplication": [
        "scan",
        "translation"
      ],
      "afterOffer": [
        "apostille",
        "certified-copy"
      ],
      "translationInto": "English",
      "notes": [
        "Rules differ by programme. The University of Athens wants an apostille or a notarised copy for medicine.",
        "Documents in Cyrillic need a certified English translation."
      ],
      "source": "https://cese.auth.gr/admissions",
      "lastVerified": "2026-12-25",
      "status": "needs-review"
    },
    "departure": [
      {
        "id": "gr-housing",
        "stage": "money",
        "title": "Look for a place to live",
        "detail": "Student halls have few places and give priority to students with low income, so most international students rent a flat or a room.",
        "href": "https://studyingreece.edu.gr/survival-guide/"
      },
      {
        "id": "gr-register",
        "stage": "arrive",
        "title": "Register if you stay more than 3 months",
        "detail": "EU citizens may have to register their residence with the local authority after 3 months.",
        "href": "https://europa.eu/youreurope/citizens/residence/documents-formalities/registering-residence/index_en.htm"
      },
      {
        "id": "gr-academic-id",
        "stage": "arrive",
        "title": "Order your student card",
        "detail": "The academic ID is free, you order it online, and it gives you cheaper public transport and museum tickets.",
        "href": "https://studyingreece.edu.gr/survival-guide/"
      }
    ]
  },
  {
    "facts": {
      "id": "cyprus",
      "name": "Cyprus",
      "region": "europe",
      "euEea": true,
      "instructionLanguages": [
        "Greek",
        "English"
      ],
      "englishTaughtBachelors": "many",
      "tuitionEu": [
        0,
        25000
      ],
      "tuitionNonEu": [
        6800,
        25000
      ],
      "livingCostMonthly": [
        1200,
        1900
      ],
      "mainRoutes": [
        "eu-direct"
      ],
      "applicationWindow": "Private universities take applications until about early September",
      "keyFacts": [
        "EU citizens pay no tuition for a first bachelor’s degree at public universities, except the Open University",
        "Private universities teach many bachelor’s programmes in English and charge about 9,000 to 12,000 euro a year",
        "Medicine and dentistry in English cost about 23,000 to 25,000 euro a year and need very high school grades"
      ],
      "difficulty": "accessible",
      "sourceUrl": "https://education.ec.europa.eu/study-in-europe/country-profiles/cyprus",
      "lastVerified": "2026-12-25",
      "status": "needs-review"
    },
    "costs": {
      "rent": 600,
      "food": 350,
      "transport": 60,
      "other": 190,
      "source": "https://euc.ac.cy/en/admissions/frequently-asked-questions-faqs/"
    },
    "flight": 120,
    "documents": {
      "country": "Cyprus",
      "summary": "Scans of your diploma and grades in English when you apply. Certified copies may be asked for later.",
      "atApplication": [
        "scan",
        "translation"
      ],
      "afterOffer": [
        "certified-copy"
      ],
      "translationInto": "English",
      "notes": [
        "European University Cyprus accepts an identity card from EU citizens instead of a passport."
      ],
      "source": "https://euc.ac.cy/en/admissions/how-to-apply/undergraduate/",
      "lastVerified": "2026-12-25",
      "status": "needs-review"
    },
    "departure": [
      {
        "id": "cy-housing",
        "stage": "money",
        "title": "Book your housing early",
        "detail": "Expect a monthly rent of about 600 to 1,000 euro and apply for university housing as soon as you are accepted.",
        "href": "https://euc.ac.cy/en/admissions/frequently-asked-questions-faqs/"
      },
      {
        "id": "cy-health",
        "stage": "money",
        "title": "Arrange health cover",
        "detail": "EU students need health insurance or a European Health Insurance Card.",
        "href": "https://www.unic.ac.cy/nicosia/visa-information/"
      },
      {
        "id": "cy-register",
        "stage": "arrive",
        "title": "Register with the Migration Department",
        "detail": "EU citizens apply for a residence document within 4 months of arriving, and the university helps with it.",
        "href": "https://www.unic.ac.cy/nicosia/visa-information/"
      }
    ]
  },
  {
    "facts": {
      "id": "romania",
      "name": "Romania",
      "region": "europe",
      "euEea": true,
      "instructionLanguages": [
        "Romanian",
        "English"
      ],
      "englishTaughtBachelors": "many",
      "tuitionEu": [
        0,
        10000
      ],
      "tuitionNonEu": [
        2000,
        10000
      ],
      "livingCostMonthly": [
        600,
        900
      ],
      "mainRoutes": [
        "eu-direct"
      ],
      "applicationWindow": "Medicine in English: about February to August; other programmes: mostly July and September",
      "keyFacts": [
        "EU citizens apply under the same conditions and pay the same tuition fees as Romanian students",
        "Medicine in English costs about 9,000 to 10,000 euro a year; many other programmes cost far less",
        "Your Bulgarian diploma must be recognised in Romania before you can enrol"
      ],
      "difficulty": "competitive",
      "sourceUrl": "https://education.ec.europa.eu/study-in-europe/country-profiles/romania",
      "lastVerified": "2026-12-25",
      "status": "needs-review"
    },
    "costs": {
      "rent": 250,
      "food": 230,
      "transport": 20,
      "other": 100,
      "source": "https://education.ec.europa.eu/study-in-europe/country-profiles/romania"
    },
    "flight": 100,
    "documents": {
      "country": "Romania",
      "summary": "Certified copies with notarised translations, plus recognition of your diploma.",
      "atApplication": [
        "certified-copy",
        "sworn-translation"
      ],
      "afterOffer": [
        "recognition"
      ],
      "translationInto": "Romanian; often English or French too",
      "notes": [
        "Romania doesn't ask for an apostille on Bulgarian school documents.",
        "Carol Davila University in Bucharest accepts only translations into Romanian.",
        "The medical university in Cluj-Napoca wants a passport, not an identity card."
      ],
      "source": "https://studyinromania.gov.ro/recognition",
      "lastVerified": "2026-12-25",
      "status": "needs-review"
    },
    "departure": [
      {
        "id": "ro-recognition",
        "stage": "paperwork",
        "title": "Get your diploma recognised",
        "detail": "The national centre CNRED recognises diplomas from the EU. Ask your university whether it sends the file or you do.",
        "href": "https://studyinromania.gov.ro/recognition"
      },
      {
        "id": "ro-housing",
        "stage": "money",
        "title": "Ask about a place in student halls",
        "detail": "Universities offer dormitories, and private flats are also easy to find.",
        "href": "https://education.ec.europa.eu/study-in-europe/country-profiles/romania"
      },
      {
        "id": "ro-register",
        "stage": "arrive",
        "title": "Register if you stay more than 3 months",
        "detail": "EU citizens staying longer than 3 months must register with the local authorities.",
        "href": "https://education.ec.europa.eu/study-in-europe/country-profiles/romania"
      }
    ]
  }
];
