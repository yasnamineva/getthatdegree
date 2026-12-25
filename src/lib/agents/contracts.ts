// Delegation contract (instructions §4.3) and human review ticket (§10.4).
// Roles run inside one model call today, so these types describe the hand-over
// for any job that is split into separate calls later.

import type { Confidence, Evidence } from "@/lib/evidence";
import type { AgentRoleId } from "./roles";

export type DelegatedTask = {
  task_id: string;
  request_summary: string;
  agent_role: AgentRoleId;
  inputs: Record<string, unknown>;
  student_or_product_context: string;
  required_sources: string[];
  /** JSON schema the findings must follow. */
  required_output_schema: Record<string, unknown>;
  constraints: string[];
  deadline_or_priority?: string;
  uncertainties_to_resolve: string[];
};

/** What a role returns. It reports findings; it never changes a profile or record itself. */
export type AgentFindings = {
  task_id: string;
  agent_role: AgentRoleId;
  findings: { statement: string; kind: "fact" | "interpretation" | "estimate" | "recommendation"; evidence: Evidence[] }[];
  confidence: Confidence;
  uncertainties: string[];
  recommended_next_actions: string[];
};

export type HumanReviewTicket = {
  category: string;
  severity: "low" | "medium" | "high";
  entity_type: string;
  entity_id: string;
  summary: string;
  evidence: { url: string; finding: string }[];
  recommended_action: string;
  user_impact: string;
};
