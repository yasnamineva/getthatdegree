import type { FieldId } from "@/lib/types";

/** The photograph at the top of a field's page and of the careers it leads to. */
export const fieldPhotos: Record<FieldId, string> = {
  computing: "computer-lab",
  engineering: "site-plans",
  mathematics: "blackboard",
  "natural-sciences": "laboratory",
  medicine: "medical-students",
  health: "nurse",
  psychology: "counselling",
  business: "group-table",
  economics: "budget",
  law: "landing-books",
  "social-sciences": "seminar",
  media: "interview-crew",
  humanities: "first-shortlist",
  languages: "student-writing",
  "arts-design": "guide-portfolio",
  architecture: "landing-institute",
  education: "school",
  environment: "plant-study",
  hospitality: "hotel-desk",
};
