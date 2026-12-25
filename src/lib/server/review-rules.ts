// What must be true before a record can go to review or be approved. The
// database separately enforces roles, MFA, versions and "not your own work".

import { isStaleRecord, type ProgrammeRecord } from "@/lib/evidence";
import { checkRecord } from "@/lib/record-quality";
import { ApiError } from "./errors";
import { obj, oneOf, str } from "./validate";

export const decisionInput = obj({ decision: oneOf("approve", "reject", "request_research"), reason: str({ min: 10, max: 1000 }) });
export const ticketPatch = obj({
  status: oneOf("open", "in_progress", "resolved", "dismissed"),
  resolution: (v, path) => (v === undefined ? undefined : str({ min: 10, max: 1000 })(v, path)),
});

export function assertReviewable(record: ProgrammeRecord) {
  const errors = checkRecord(record).filter((i) => i.severity === "error");
  if (errors.length) throw new ApiError("not_ready", `Fix these first: ${errors.slice(0, 5).map((e) => `${e.field}: ${e.message}`).join(" ")}`);
}

export function assertApprovable(record: ProgrammeRecord, today: string) {
  assertReviewable(record);
  if (isStaleRecord(record.checkedAt, today)) throw new ApiError("not_ready", "The sources were checked too long ago. Check them again before you approve.");
}
