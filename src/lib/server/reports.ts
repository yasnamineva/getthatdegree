// "Something is wrong here" reports from anyone, signed in or not. We keep no
// name, account or address, and blank out contact details typed into the text.

import { getProgramme, getUniversity } from "@/lib/catalog";
import { ApiError } from "./errors";
import { obj, slug, str, type Infer } from "./validate";

export const reportInput = obj({ programmeId: slug, field: str({ max: 80 }), message: str({ min: 5, max: 1000 }) });

/** Email addresses, international numbers and Bulgarian mobile numbers. Dates and fees stay readable. */
export const redactContacts = (s: string) =>
  s.replace(/[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+/g, "[email removed]").replace(/\+\d(?:[\s()-]?\d){7,14}|\b08\d(?:[\s-]?\d){7}\b/g, "[number removed]");

/** A human review ticket in the §10.4 format. */
export function reportTicket(input: Infer<typeof reportInput>) {
  const programme = getProgramme(input.programmeId);
  if (!programme) throw new ApiError("not_found");
  const aboutDate = /date|deadline|срок|дат/i.test(input.field);
  return {
    category: "reported_error",
    severity: aboutDate ? "high" : "medium",
    entity_type: "programme",
    entity_id: programme.id,
    field_name: redactContacts(input.field),
    summary: `Reported error: ${programme.name}, ${getUniversity(programme.universityId).name}`.slice(0, 300),
    evidence: [{ url: programme.sourceUrl, finding: redactContacts(input.message) }],
    recommended_action: "Open the official page, compare it with our record and correct the record if needed.",
    user_impact: aboutDate ? "Students could miss a deadline." : "Students could plan with wrong information.",
    origin: "public_report",
  };
}
