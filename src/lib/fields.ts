// Study-field taxonomy shared by Discover (M3), the Wizard (M4) and the catalog (M5).
// Broad groupings loosely follow ISCED-F 2013; RIASEC links are the usual
// Holland-code associations and are guidance, not a prediction.

import type { FieldId, Riasec } from "@/lib/types";

export type Field = {
  id: FieldId;
  label: string;
  /** ISCED-F 2013 broad or narrow code this field maps to. */
  isced: string;
  description: string;
  riasec: Riasec[];
  /** School subjects universities most often expect. */
  subjects: string[];
  careers: string[];
};

export const fields: Field[] = [
  {
    id: "computing",
    label: "Computer Science & IT",
    isced: "06",
    description: "Software, algorithms, data, AI and how computer systems are built.",
    riasec: ["I", "R", "C"],
    subjects: ["Mathematics", "Informatics"],
    careers: ["Software engineer", "Data scientist", "Security analyst", "Product engineer"],
  },
  {
    id: "engineering",
    label: "Engineering",
    isced: "071",
    description: "Designing and building machines, structures, electronics and energy systems.",
    riasec: ["R", "I"],
    subjects: ["Mathematics", "Physics"],
    careers: ["Mechanical engineer", "Electrical engineer", "Civil engineer", "Aerospace engineer"],
  },
  {
    id: "mathematics",
    label: "Mathematics & Statistics",
    isced: "054",
    description: "Pure and applied mathematics, statistics and quantitative modelling.",
    riasec: ["I", "C"],
    subjects: ["Mathematics"],
    careers: ["Actuary", "Statistician", "Quantitative analyst", "Researcher"],
  },
  {
    id: "natural-sciences",
    label: "Natural Sciences",
    isced: "05",
    description: "Biology, chemistry, physics and earth sciences, in the lab and in the field.",
    riasec: ["I", "R"],
    subjects: ["Biology", "Chemistry", "Physics", "Mathematics"],
    careers: ["Research scientist", "Lab analyst", "Biotech specialist", "Science teacher"],
  },
  {
    id: "medicine",
    label: "Medicine & Dentistry",
    isced: "0912",
    description: "Training to become a doctor or dentist: long, demanding and highly regulated.",
    riasec: ["I", "S"],
    subjects: ["Biology", "Chemistry"],
    careers: ["Physician", "Surgeon", "Dentist", "Medical researcher"],
  },
  {
    id: "health",
    label: "Health & Life Care",
    isced: "091",
    description: "Nursing, pharmacy, physiotherapy, public health and other care professions.",
    riasec: ["S", "I"],
    subjects: ["Biology", "Chemistry"],
    careers: ["Pharmacist", "Physiotherapist", "Nurse", "Public-health officer"],
  },
  {
    id: "psychology",
    label: "Psychology",
    isced: "0313",
    description: "How people think, feel and behave, studied scientifically.",
    riasec: ["S", "I"],
    subjects: ["Biology", "Mathematics"],
    careers: ["Clinical psychologist", "UX researcher", "HR specialist", "Counsellor"],
  },
  {
    id: "business",
    label: "Business & Management",
    isced: "041",
    description: "How organisations work: management, marketing, finance and entrepreneurship.",
    riasec: ["E", "C"],
    subjects: ["Mathematics", "English"],
    careers: ["Consultant", "Marketing manager", "Founder", "Financial analyst"],
  },
  {
    id: "economics",
    label: "Economics & Finance",
    isced: "0311",
    description: "Markets, policy and money, with a strong quantitative core.",
    riasec: ["I", "E", "C"],
    subjects: ["Mathematics"],
    careers: ["Economist", "Policy analyst", "Investment analyst", "Central-bank researcher"],
  },
  {
    id: "law",
    label: "Law",
    isced: "042",
    description: "Legal systems, rights and argument; often tied to one country's legal system.",
    riasec: ["E", "S", "I"],
    subjects: ["History", "Literature"],
    careers: ["Lawyer", "Legal adviser", "Judge", "Policy officer"],
  },
  {
    id: "social-sciences",
    label: "Politics & Social Sciences",
    isced: "031",
    description: "Politics, international relations, sociology and anthropology.",
    riasec: ["S", "I", "E"],
    subjects: ["History", "Geography"],
    careers: ["Diplomat", "Researcher", "NGO manager", "Public servant"],
  },
  {
    id: "media",
    label: "Media & Communication",
    isced: "032",
    description: "Journalism, communication, film and digital media.",
    riasec: ["A", "E", "S"],
    subjects: ["Literature", "English"],
    careers: ["Journalist", "Communications manager", "Content producer", "PR specialist"],
  },
  {
    id: "humanities",
    label: "History, Philosophy & Humanities",
    isced: "022",
    description: "History, philosophy, religion and culture, with a lot of reading and writing.",
    riasec: ["I", "A", "S"],
    subjects: ["History", "Literature", "Philosophy"],
    careers: ["Researcher", "Archivist", "Editor", "Teacher"],
  },
  {
    id: "languages",
    label: "Languages & Literature",
    isced: "023",
    description: "Linguistics, translation and the literature of one or more languages.",
    riasec: ["A", "S"],
    subjects: ["Literature", "English", "Foreign languages"],
    careers: ["Translator", "Interpreter", "Editor", "Teacher"],
  },
  {
    id: "arts-design",
    label: "Art & Design",
    isced: "021",
    description: "Fine art, graphic, fashion, product and interaction design. Usually needs a portfolio.",
    riasec: ["A", "R"],
    subjects: ["Art"],
    careers: ["Designer", "Illustrator", "Art director", "UX designer"],
  },
  {
    id: "architecture",
    label: "Architecture & Urban Planning",
    isced: "0731",
    description: "Designing buildings and cities, between art and engineering.",
    riasec: ["A", "R", "I"],
    subjects: ["Mathematics", "Physics", "Art"],
    careers: ["Architect", "Urban planner", "Interior architect", "Landscape architect"],
  },
  {
    id: "education",
    label: "Education",
    isced: "011",
    description: "Teaching and learning, from early childhood to adult education.",
    riasec: ["S", "A"],
    subjects: [],
    careers: ["Teacher", "Education specialist", "School counsellor", "Curriculum designer"],
  },
  {
    id: "environment",
    label: "Environment & Agriculture",
    isced: "052",
    description: "Climate, ecology, sustainability, food and agricultural systems.",
    riasec: ["R", "I", "S"],
    subjects: ["Biology", "Geography", "Chemistry"],
    careers: ["Environmental consultant", "Sustainability manager", "Agronomist", "Conservation scientist"],
  },
  {
    id: "hospitality",
    label: "Hospitality, Tourism & Sport",
    isced: "101",
    description: "Hotel and event management, tourism and sport science.",
    riasec: ["E", "S", "R"],
    subjects: ["English"],
    careers: ["Hotel manager", "Event manager", "Tourism officer", "Sports coach"],
  },
];

const byId = new Map(fields.map((f) => [f.id, f]));

export function getField(id: FieldId) {
  return byId.get(id)!;
}

export const riasecLabels: Record<Riasec, { name: string; short: string }> = {
  R: { name: "Realistic", short: "Hands-on: building, fixing, working with tools and nature" },
  I: { name: "Investigative", short: "Curious: analysing, researching, solving problems" },
  A: { name: "Artistic", short: "Creative: expressing ideas, designing, writing" },
  S: { name: "Social", short: "Helping: teaching, caring, working with people" },
  E: { name: "Enterprising", short: "Leading: persuading, organising, starting things" },
  C: { name: "Conventional", short: "Organising: data, detail, structure and accuracy" },
};

/** Rank fields by how well their RIASEC links match a student's top codes. */
export function fieldsForCode(code: Riasec[]): FieldId[] {
  const weight = (r: Riasec) => {
    const i = code.indexOf(r);
    return i < 0 ? 0 : 3 - i;
  };
  return fields
    .map((f) => ({ id: f.id, score: f.riasec.reduce((sum, r, i) => sum + weight(r) * (i === 0 ? 1.5 : 1), 0) }))
    .filter((f) => f.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((f) => f.id);
}
