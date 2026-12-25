import type { ProgrammeDraft } from "@/lib/catalogue/draft";
import type { University } from "@/lib/types";

export const universities: University[] = [
  { id: "polytechnique", name: "École Polytechnique", city: "Paris", country: "France", region: "europe", website: "https://www.polytechnique.edu" },
  { id: "tse", name: "Toulouse School of Economics", city: "Toulouse", country: "France", region: "europe", website: "https://www.tse-fr.eu" },
  { id: "ieseg", name: "IÉSEG School of Management", city: "Lille", country: "France", region: "europe", website: "https://www.ieseg.fr" },
  { id: "hunimed", name: "Humanitas University", city: "Milan", country: "Italy", region: "europe", website: "https://www.hunimed.eu" },
  { id: "unicatt", name: "Università Cattolica del Sacro Cuore", city: "Milan", country: "Italy", region: "europe", website: "https://www.unicatt.eu" },
  { id: "luiss", name: "Luiss University", city: "Rome", country: "Italy", region: "europe", website: "https://www.luiss.it" },
  { id: "unipd", name: "University of Padua", city: "Padua", country: "Italy", region: "europe", website: "https://www.unipd.it" },
  { id: "uam", name: "Universidad Autónoma de Madrid", city: "Madrid", country: "Spain", region: "europe", website: "https://www.uam.es" },
];

export const drafts: ProgrammeDraft[] = [
  { id: "polytechnique-maths-cs", universityId: "polytechnique", name: "Bachelor of Science: Mathematics and Computer Science", field: "Computer Science", fieldId: "computing", durationYears: 3, intake: "September 2027", route: "École Polytechnique online application", routeId: "eu-direct" },
  { id: "polytechnique-maths-economics", universityId: "polytechnique", name: "Bachelor of Science: Mathematics and Economics", field: "Economics", fieldId: "economics", durationYears: 3, intake: "September 2027", route: "École Polytechnique online application", routeId: "eu-direct" },
  { id: "tse-economics", universityId: "tse", name: "TSE Bachelor of Science: Economics", field: "Economics", fieldId: "economics", durationYears: 3, intake: "September 2027", route: "TSE international application", routeId: "eu-direct" },
  { id: "tse-quantitative-social-sciences", universityId: "tse", name: "TSE Bachelor of Science: Quantitative Social Sciences", field: "Social Sciences", fieldId: "social-sciences", durationYears: 3, intake: "September 2027", route: "TSE international application", routeId: "eu-direct" },
  { id: "tse-mathematics", universityId: "tse", name: "TSE Bachelor of Science: Mathematics", field: "Mathematics", fieldId: "mathematics", durationYears: 3, intake: "September 2027", route: "TSE international application", routeId: "eu-direct" },
  { id: "ieseg-international-business", universityId: "ieseg", name: "Bachelor in International Business", field: "International Business", fieldId: "business", language: "English or French", durationYears: 3, intake: "September 2027", route: "IÉSEG online application", routeId: "eu-direct" },
  { id: "ieseg-grande-ecole", universityId: "ieseg", name: "Grande École Program (Master in Management, entry after school)", field: "Business", fieldId: "business", language: "English or French", durationYears: 5, intake: "September 2027", route: "IÉSEG online application", routeId: "eu-direct" },
  { id: "hunimed-medicine", universityId: "hunimed", name: "Medicine and Surgery (Humanitas)", field: "Medicine", fieldId: "medicine", durationYears: 6, intake: "September 2027", route: "Humanitas University Registration Portal", routeId: "eu-direct" },
  { id: "hunimed-medtec", universityId: "hunimed", name: "MEDTEC School: Medicine and Biomedical Engineering", field: "Medicine", fieldId: "medicine", durationYears: 6, intake: "September 2027", route: "Humanitas University Registration Portal", routeId: "eu-direct" },
  { id: "unicatt-economics-management", universityId: "unicatt", name: "Economics and Management (Cattolica)", field: "Economics", fieldId: "economics", durationYears: 3, intake: "September 2027", route: "Università Cattolica international application", routeId: "eu-direct" },
  { id: "unicatt-irga", universityId: "unicatt", name: "International Relations and Global Affairs (Cattolica)", field: "International Relations", fieldId: "social-sciences", durationYears: 3, intake: "September 2027", route: "Università Cattolica international application", routeId: "eu-direct" },
  { id: "unicatt-psychology", universityId: "unicatt", name: "Psychology (Cattolica)", field: "Psychology", fieldId: "psychology", durationYears: 3, intake: "September 2027", route: "Università Cattolica international application", routeId: "eu-direct" },
  { id: "unicatt-medicine", universityId: "unicatt", name: "Medicine and Surgery (Cattolica, Rome)", field: "Medicine", fieldId: "medicine", durationYears: 6, intake: "September 2027", route: "Università Cattolica international application", routeId: "eu-direct" },
  { id: "luiss-business-administration", universityId: "luiss", name: "Business Administration (Luiss)", field: "Business", fieldId: "business", durationYears: 3, intake: "September 2027", route: "Luiss application platform", routeId: "eu-direct" },
  { id: "luiss-management-ai", universityId: "luiss", name: "Management and Artificial Intelligence (Luiss)", field: "Business and Artificial Intelligence", fieldId: "business", durationYears: 3, intake: "September 2027", route: "Luiss application platform", routeId: "eu-direct" },
  { id: "luiss-ppe", universityId: "luiss", name: "Politics: Philosophy and Economics (Luiss)", field: "Politics, Philosophy and Economics", fieldId: "social-sciences", durationYears: 3, intake: "September 2027", route: "Luiss application platform", routeId: "eu-direct" },
  { id: "luiss-global-law", universityId: "luiss", name: "Global Law (Luiss)", field: "Law", fieldId: "law", durationYears: 3, intake: "September 2027", route: "Luiss application platform", routeId: "eu-direct" },
  { id: "unipd-psychological-science", universityId: "unipd", name: "Psychological Science", field: "Psychology", fieldId: "psychology", durationYears: 3, intake: "September 2027", route: "Apply.unipd.it", routeId: "eu-direct" },
  { id: "unipd-information-engineering", universityId: "unipd", name: "Information Engineering", field: "Engineering", fieldId: "engineering", durationYears: 3, intake: "September 2027", route: "Apply.unipd.it", routeId: "eu-direct" },
  { id: "unipd-medicine", universityId: "unipd", name: "Medicine and Surgery (Padua)", field: "Medicine", fieldId: "medicine", durationYears: 6, intake: "Autumn 2027", route: "Universitaly", routeId: "universitaly" },
  { id: "uam-economics-finance", universityId: "uam", name: "Economics and Finance (UAM)", field: "Economics and Finance", fieldId: "economics", language: "Spanish and English", durationYears: 4, intake: "September 2027", route: "UAM Early Admission", routeId: "eu-direct" },
  { id: "uam-business-analytics", universityId: "uam", name: "Business Analytics (UAM)", field: "Business Analytics", fieldId: "business", language: "Spanish and English", durationYears: 4, intake: "September 2027", route: "UAM Early Admission", routeId: "eu-direct" },
  { id: "uam-tourism", universityId: "uam", name: "Tourism (UAM)", field: "Tourism", fieldId: "hospitality", language: "Spanish", durationYears: 4, intake: "September 2027", route: "UAM Early Admission", routeId: "eu-direct" },
  { id: "bocconi-ai", universityId: "bocconi", name: "Mathematical and Computing Sciences for Artificial Intelligence", field: "Artificial Intelligence", fieldId: "computing", durationYears: 3, intake: "September 2027", route: "Bocconi online application", routeId: "eu-direct" },
  { id: "bocconi-politics", universityId: "bocconi", name: "International Politics and Government", field: "Politics", fieldId: "social-sciences", durationYears: 3, intake: "September 2027", route: "Bocconi online application", routeId: "eu-direct" },
  { id: "ie-computer-science-ai", universityId: "ie", name: "Computer Science and Artificial Intelligence (IE)", field: "Computer Science", fieldId: "computing", durationYears: 4, intake: "September 2027", route: "IE online application (rolling rounds)", routeId: "eu-direct" },
  { id: "ie-laws", universityId: "ie", name: "Bachelor of Laws (IE)", field: "Law", fieldId: "law", durationYears: 4, intake: "September 2027", route: "IE online application (rolling rounds)", routeId: "eu-direct" },
  { id: "polimi-engineering-science", universityId: "polimi", name: "Engineering Science", field: "Engineering", fieldId: "engineering", durationYears: 3, intake: "September 2027", route: "Politecnico di Milano online services", routeId: "eu-direct" },
];
