// Static placeholder content. Swap for an API/CMS source once the backend exists.

export type KeyTopic = {
  slug: string;
  title: string;
  summary: string;
  intro: string;
  points: string[];
};

export const keyTopics: KeyTopic[] = [
  {
    slug: "choosing-universities",
    title: "Choosing universities and programmes",
    summary: "Build a shortlist that matches your profile, budget and goals.",
    intro:
      "A good shortlist balances ambition with realistic chances. It starts from your academic background, the subjects you want to study and the countries you would actually move to.",
    points: [
      "Compare programmes on structure, teaching language, tuition and living costs rather than rankings alone.",
      "Mix ambitious, target and safer choices so a single rejection does not end your plans for the year.",
      "Check whether the programme leads to the qualification you need, for example for regulated professions such as medicine or law.",
      "Save programmes to your profile so requirements and deadlines are tracked automatically.",
    ],
  },
  {
    slug: "requirements-eligibility",
    title: "Admission requirements and eligibility",
    summary: "Understand what each programme expects before you apply.",
    intro:
      "Requirements differ by country, university, programme and applicant category. Reading them early avoids discovering a missing subject or grade threshold too late.",
    points: [
      "Check how your secondary-school diploma is recognised in the destination country and whether extra exams are required.",
      "Look for subject prerequisites, minimum grades and entrance exams specific to each programme.",
      "Note whether requirements differ for EU and non-EU applicants.",
      "Every requirement on the platform shows its official source and the date it was last checked.",
    ],
  },
  {
    slug: "documents-translations",
    title: "Documents, translations and certification",
    summary: "Know which documents you need and how they must be prepared.",
    intro:
      "Most applications fail on paperwork rather than grades. Each programme has its own list of documents, formats and certification rules.",
    points: [
      "Prepare transcripts, diplomas, ID, CV and motivation letters in the formats each university accepts.",
      "Find out whether you need official translations, apostilles or certified copies, and how long they take.",
      "Keep one master version of each document and track which application uses which version.",
      "Generated checklists show what is missing for every application in one view.",
    ],
  },
  {
    slug: "deadlines-intakes",
    title: "Deadlines and intakes",
    summary: "Never miss a deadline across countries and application systems.",
    intro:
      "Deadlines vary by country, intake and application route. Some systems open a year before the course starts, others close only weeks before.",
    points: [
      "Distinguish between early, regular and late deadlines, and between scholarship and admission deadlines.",
      "Account for centralised application systems that bundle several choices into one submission.",
      "Plan backwards from each deadline for exams, translations and recommendation letters.",
      "Your calendar uses only dates confirmed by an official page for your intake. Other dates stay on a list to confirm.",
    ],
  },
  {
    slug: "language-tests",
    title: "Language certificates and standardised tests",
    summary: "Plan exams early enough to have results before you apply.",
    intro:
      "Many programmes require proof of language ability or standardised test scores. Test dates and result turnaround times can decide whether you make a deadline.",
    points: [
      "Check which certificates each programme accepts and the minimum score per section.",
      "Book exam dates with enough buffer for a retake if needed.",
      "Track certificate validity periods, as some expire after two years.",
      "Exam registration and result dates appear alongside application deadlines in your calendar.",
    ],
  },
  {
    slug: "funding-visas",
    title: "Scholarships, funding and visas",
    summary: "Budget for your studies and prepare for the move.",
    intro:
      "Getting in is only part of the journey. Funding, visas and enrolment steps have their own requirements and timelines.",
    points: [
      "Search scholarships by country, programme and eligibility, and note their separate deadlines.",
      "Estimate total costs including tuition, deposits, accommodation and living expenses.",
      "Where a visa is needed, plan for financial evidence, appointments and processing times.",
      "Book a consultation with an adviser when your situation needs a human review.",
    ],
  },
];
