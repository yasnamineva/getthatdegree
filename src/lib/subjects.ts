// Subjects, finer than the study fields: "Cyber Security" inside computing.
// They are read from the official title, so a new programme needs no extra data.
// A programme can have several. When the title says nothing ("Bachelor of
// Commerce"), the catalogue's own field name decides.

import type { FieldId, Programme } from "@/lib/types";

export type Subject = { id: string; label: string; fieldId: FieldId; title: RegExp };

export const subjects: Subject[] = [
  { id: "computer-science", label: "Computer Science", fieldId: "computing", title: /computer science|computing science|\binformatics\b|computational science|компютърни науки|информатика/ },
  { id: "software-engineering", label: "Software Engineering", fieldId: "computing", title: /software|софтуер|уеб технологии/ },
  { id: "artificial-intelligence", label: "Artificial Intelligence", fieldId: "computing", title: /artificial intelligence|\bai\b|изкуствен интелект/ },
  { id: "data-science", label: "Data Science & Analytics", fieldId: "computing", title: /data science|business analytics/ },
  { id: "cyber-security", label: "Cyber Security", fieldId: "computing", title: /cyber ?security|киберсигурност/ },
  { id: "computer-engineering", label: "Computer Engineering", fieldId: "computing", title: /computer engineering|computing engineering|компютърни системи|компютърно (и софтуерно )?инженерство/ },
  { id: "information-systems", label: "Information Systems & IT", fieldId: "computing", title: /information systems|information management|information technology\)|информационни технологии/ },
  { id: "games", label: "Game Design & Development", fieldId: "arts-design", title: /\bgame|videogames|computer arts/ },
  { id: "aerospace-engineering", label: "Aerospace & Aviation Engineering", fieldId: "engineering", title: /aerospace|aviation/ },
  { id: "mechanical-engineering", label: "Mechanical & Automotive Engineering", fieldId: "engineering", title: /mechanical engineering|автомобилно/ },
  { id: "electrical-engineering", label: "Electrical & Electronic Engineering", fieldId: "engineering", title: /electrical|electronics|infotronic/ },
  { id: "mechatronics", label: "Mechatronics", fieldId: "engineering", title: /mechatronic|infotronic|мехатроника/ },
  { id: "civil-engineering", label: "Civil Engineering", fieldId: "engineering", title: /civil engineering|construction management|строителство/ },
  { id: "biomedical-engineering", label: "Biomedical Engineering", fieldId: "engineering", title: /biomedical engineering|medtec/ },
  { id: "energy-engineering", label: "Energy", fieldId: "engineering", title: /energy/ },
  { id: "industrial-engineering", label: "Industrial Engineering", fieldId: "engineering", title: /industrial engineering|business engineering/ },
  { id: "chemical-engineering", label: "Chemical Engineering", fieldId: "engineering", title: /chemical engineering/ },
  { id: "navigation", label: "Ship Navigation", fieldId: "engineering", title: /корабоводене/ },
  { id: "general-engineering", label: "General Engineering", fieldId: "engineering", title: /general engineering|engineering science|integrated engineering|engineering technology|bachelor of engineering (with honours|\(honours\))/ },
  { id: "mathematics", label: "Mathematics", fieldId: "mathematics", title: /mathematic/ },
  { id: "biology", label: "Biology & Life Sciences", fieldId: "natural-sciences", title: /life sciences?|\bbiology|biomedical sciences|biomedicine|bioscience|brain science|marine sciences|биология/ },
  { id: "biotechnology", label: "Biotechnology & Bioinformatics", fieldId: "natural-sciences", title: /biotechnology|bioinformatics|биотехнологии/ },
  { id: "chemistry", label: "Chemistry", fieldId: "natural-sciences", title: /chemistry|парфюмерия/ },
  { id: "physics", label: "Physics & Astronomy", fieldId: "natural-sciences", title: /\bphysics|astronomy/ },
  { id: "natural-sciences", label: "General Natural Sciences", fieldId: "natural-sciences", title: /programme in science$|^science and technology/ },
  { id: "medicine", label: "Medicine", fieldId: "medicine", title: /^(?!.*(dental|veterin)).*(\bmedicine\b|\bmedical (degree|\(in)|medtec)|^медицина/ },
  { id: "dentistry", label: "Dentistry", fieldId: "medicine", title: /dental|dentistry|odontology|дентална/ },
  { id: "veterinary-medicine", label: "Veterinary Medicine", fieldId: "medicine", title: /veterin|ветеринарна/ },
  { id: "nursing", label: "Nursing", fieldId: "health", title: /nursing|медицинска сестра/ },
  { id: "pharmacy", label: "Pharmacy", fieldId: "health", title: /pharmacy|фармация/ },
  { id: "physiotherapy", label: "Physiotherapy", fieldId: "health", title: /physiotherapy|physio-kin|кинезитерапия/ },
  { id: "public-health", label: "Public Health", fieldId: "health", title: /public health/ },
  { id: "medical-imaging", label: "Medical Imaging & Informatics", fieldId: "health", title: /medical imaging|medical informatics/ },
  { id: "sport", label: "Sport", fieldId: "hospitality", title: /\bsport|спортен/ },
  { id: "tourism-hospitality", label: "Tourism & Hospitality", fieldId: "hospitality", title: /tourism|hospitality|hotel|turismo|туриз/ },
  { id: "psychology", label: "Psychology", fieldId: "psychology", title: /psycholog|^психология/ },
  { id: "business", label: "Business & Management", fieldId: "business", title: /business (and |& )?(management|administration)|business and economics|economics and business administration|business economics|economics and management|commerce|^management|in management|digital business|leadership –|entrepreneurship and management|technology management|бизнес администрация|мениджмънт и маркетинг|бизнес психология|управление на бизнеса|спортен мениджмънт/ },
  { id: "international-business", label: "International Business", fieldId: "business", title: /international business|international management|global business|международен бизнес/ },
  { id: "marketing", label: "Marketing", fieldId: "business", title: /marketing|маркетинг/ },
  { id: "entrepreneurship", label: "Entrepreneurship", fieldId: "business", title: /entrepreneurship|предприемачество/ },
  { id: "finance", label: "Finance & Accounting", fieldId: "economics", title: /financ|accounting|финанси|счетоводство/ },
  { id: "economics", label: "Economics", fieldId: "economics", title: /(?<!business )economics(?! and business administration| in tourism)|social-economic|economy and|volkswirtschaft|^икономика$/ },
  { id: "econometrics", label: "Econometrics", fieldId: "economics", title: /econometrics/ },
  { id: "law", label: "Law", fieldId: "law", title: /\blaws?\b|recht|^право$/ },
  { id: "international-relations", label: "International Relations", fieldId: "social-sciences", title: /international (relations|studies|politics)|commercial diplomacy|международни отношения/ },
  { id: "politics", label: "Politics & PPE", fieldId: "social-sciences", title: /politics|political science|public policy/ },
  { id: "european-studies", label: "European Studies", fieldId: "social-sciences", title: /european studies/ },
  { id: "social-sciences", label: "Social Sciences", fieldId: "social-sciences", title: /social sciences|global studies|digital society|sciences po|sustainable societies|development studies/ },
  { id: "security-studies", label: "National Security", fieldId: "social-sciences", title: /национална сигурност/ },
  { id: "journalism", label: "Journalism & Media", fieldId: "media", title: /journalism|crossmedia|bachelor of media|media studies|журналистика/ },
  { id: "communication", label: "Communication & PR", fieldId: "media", title: /communications?\b(?! design)|kommunikation|комуникации/ },
  { id: "film", label: "Film & Television", fieldId: "media", title: /\bfilm|audiovisual/ },
  { id: "history", label: "History & Archaeology", fieldId: "humanities", title: /archaeology|\bhistory/ },
  { id: "art-culture", label: "Art History & Culture", fieldId: "humanities", title: /art history|arts and culture/ },
  { id: "philosophy", label: "Philosophy", fieldId: "humanities", title: /philosophy/ },
  { id: "english-studies", label: "English Studies", fieldId: "languages", title: /english (and american|literature|language and)|английска филология/ },
  { id: "translation", label: "Translation", fieldId: "languages", title: /translation/ },
  { id: "graphic-design", label: "Graphic & Digital Design", fieldId: "arts-design", title: /graphic|communication design|interaction design|digital arts|computer arts|графичен|рекламен дизайн/ },
  { id: "animation", label: "Animation & Illustration", fieldId: "arts-design", title: /animation|graphic storytelling|computer graphic arts/ },
  { id: "product-design", label: "Product & Industrial Design", fieldId: "arts-design", title: /product design|индустриален дизайн|инженерен дизайн/ },
  { id: "fashion-design", label: "Fashion Design", fieldId: "arts-design", title: /моден дизайн/ },
  { id: "architecture", label: "Architecture", fieldId: "architecture", title: /architect|архитектура/ },
  { id: "urban-planning", label: "Urban Planning", fieldId: "architecture", title: /urban|geography|spatial planning|урбанизъм/ },
  { id: "education", label: "Teaching & Education", fieldId: "education", title: /education|педагогика/ },
  { id: "environment", label: "Environment & Sustainability", fieldId: "environment", title: /environment|sustainab|natural resources|екология|clean energy/ },
  { id: "agriculture", label: "Agriculture & Food", fieldId: "environment", title: /agricultur|food technology|растителна защита|аграрен/ },
];

const byId = new Map(subjects.map((s) => [s.id, s]));
export const getSubject = (id: string) => byId.get(id);

/** Titles that read as something they are not, or name no subject at all. */
const exceptions: Record<string, string[]> = {
  "aalto-digital-systems": ["computer-engineering"],
  "unipd-information-engineering": ["computer-engineering", "electrical-engineering"],
  "monash-business": ["business"],
  "maastricht-regenerative-medicine-and-technology": ["biology", "biomedical-engineering"],
  "maastricht-circular-engineering": ["general-engineering", "environment"],
  "via-climate-supply-engineering": ["civil-engineering", "environment"],
  "tampere-socially-sustainable-societies": ["social-sciences"],
};

function read(p: Programme): string[] {
  if (exceptions[p.id]) return exceptions[p.id];
  const matching = (text: string) => subjects.filter((s) => s.title.test(text.toLowerCase())).map((s) => s.id);
  const inTitle = matching(p.name);
  return inTitle.length ? inTitle : matching(p.field);
}

const cache = new WeakMap<Programme, string[]>();

/** Ids of the subjects a programme covers, at least one. */
export function subjectsOf(p: Programme): string[] {
  let ids = cache.get(p);
  if (!ids) cache.set(p, (ids = read(p)));
  return ids;
}
