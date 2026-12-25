import type { ProgrammeDraft } from "@/lib/catalogue/draft";
import type { University } from "@/lib/types";

export const universities: University[] = [
  { id: "tu-varna", name: "Technical University of Varna", city: "Varna", country: "Bulgaria", region: "bulgaria", website: "https://www.tu-varna.bg" },
  { id: "uacg", name: "University of Architecture, Civil Engineering and Geodesy", city: "Sofia", country: "Bulgaria", region: "bulgaria", website: "https://uacg.bg" },
  { id: "uctm", name: "University of Chemical Technology and Metallurgy", city: "Sofia", country: "Bulgaria", region: "bulgaria", website: "https://uctm.edu" },
  { id: "uni-ruse", name: "University of Ruse Angel Kanchev", city: "Ruse", country: "Bulgaria", region: "bulgaria", website: "https://www.uni-ruse.bg" },
  { id: "tu-gabrovo", name: "Technical University of Gabrovo", city: "Gabrovo", country: "Bulgaria", region: "bulgaria", website: "https://www.tugab.bg" },
];

const direct = { language: "Bulgarian", intake: "Autumn 2027", route: "Direct application to the university", routeId: "bg-direct" } as const;

export const drafts: ProgrammeDraft[] = [
  { ...direct, id: "tus-software-engineering", universityId: "tu-sofia", name: "Computer and Software Engineering", field: "Computer Science", fieldId: "computing", durationYears: 4 },
  { ...direct, id: "tus-cybersecurity", universityId: "tu-sofia", name: "Cybersecurity", field: "Computer Science", fieldId: "computing", durationYears: 4 },
  { ...direct, id: "tus-artificial-intelligence", universityId: "tu-sofia", name: "Intelligent Systems and Artificial Intelligence", field: "Computer Science", fieldId: "computing", durationYears: 4 },
  { ...direct, id: "tus-mechatronics", universityId: "tu-sofia", name: "Mechatronics", field: "Engineering", fieldId: "engineering", durationYears: 4 },
  { ...direct, id: "tus-engineering-design", universityId: "tu-sofia", name: "Engineering Design", field: "Design", fieldId: "arts-design", durationYears: 4 },
  { ...direct, id: "tuv-software", universityId: "tu-varna", name: "Software and Internet Technologies", field: "Computer Science", fieldId: "computing", durationYears: 4 },
  { ...direct, id: "tuv-artificial-intelligence", universityId: "tu-varna", name: "Artificial Intelligence", field: "Computer Science", fieldId: "computing", durationYears: 4 },
  { ...direct, id: "tuv-navigation", universityId: "tu-varna", name: "Navigation", field: "Engineering", fieldId: "engineering", durationYears: 4 },
  { ...direct, id: "tuv-industrial-design", universityId: "tu-varna", name: "Industrial Design", field: "Design", fieldId: "arts-design", durationYears: 4 },
  { ...direct, id: "uacg-architecture", universityId: "uacg", name: "Architecture (integrated master's)", field: "Architecture", fieldId: "architecture", durationYears: 5.5 },
  { ...direct, id: "uacg-civil-engineering", universityId: "uacg", name: "Structural Engineering of Buildings and Facilities (integrated master's)", field: "Engineering", fieldId: "engineering", durationYears: 5 },
  { ...direct, id: "uacg-urban-planning", universityId: "uacg", name: "Urban Planning", field: "Architecture", fieldId: "architecture", durationYears: 4 },
  { ...direct, id: "uctm-biotechnology", universityId: "uctm", name: "Biotechnology", field: "Biotechnology", fieldId: "natural-sciences", durationYears: 4 },
  { ...direct, id: "uctm-perfumery-cosmetics", universityId: "uctm", name: "Perfumery and Cosmetics", field: "Chemistry", fieldId: "natural-sciences", durationYears: 4 },
  { ...direct, id: "uctm-engineering-informatics", universityId: "uctm", name: "Engineering Informatics", field: "Computer Science", fieldId: "computing", durationYears: 4 },
  { ...direct, id: "ruse-software-engineering", universityId: "uni-ruse", name: "Software Engineering", field: "Computer Science", fieldId: "computing", durationYears: 4 },
  { ...direct, id: "ruse-automotive-engineering", universityId: "uni-ruse", name: "Automotive Engineering", field: "Engineering", fieldId: "engineering", durationYears: 4 },
  { ...direct, id: "ruse-law", universityId: "uni-ruse", name: "Law (integrated master's)", field: "Law", fieldId: "law", durationYears: 5 },
  { ...direct, id: "ruse-nursing", universityId: "uni-ruse", name: "Nursing", field: "Nursing", fieldId: "health", durationYears: 4 },
  { ...direct, id: "tug-software-engineering", universityId: "tu-gabrovo", name: "Software and Computer Engineering", field: "Computer Science", fieldId: "computing", durationYears: 4 },
  { ...direct, id: "tug-mechatronics", universityId: "tu-gabrovo", name: "Mechatronics", field: "Engineering", fieldId: "engineering", durationYears: 4 },
];
