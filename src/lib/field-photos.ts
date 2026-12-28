import type { FieldId } from "@/lib/types";

/** The photograph at the top of a field's page and of the careers it leads to. */
export const fieldPhotos: Record<FieldId, string> = {
  computing: "computer-lab",
  engineering: "site-plans",
  mathematics: "lecture-seats",
  "natural-sciences": "laboratory",
  medicine: "laboratory",
  health: "laboratory",
  psychology: "students-talking",
  business: "group-table",
  economics: "budget",
  law: "landing-books",
  "social-sciences": "seminar",
  media: "student-headphones",
  humanities: "first-shortlist",
  languages: "student-writing",
  "arts-design": "guide-portfolio",
  architecture: "landing-institute",
  education: "school",
  environment: "students",
  hospitality: "station-backpacks",
};
