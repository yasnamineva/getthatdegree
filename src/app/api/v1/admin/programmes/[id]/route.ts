import { getProgramme, getUniversity } from "@/lib/catalog";
import type { ProgrammeRecord } from "@/lib/evidence";
import { route } from "@/lib/server/api";
import { ApiError, fromDb } from "@/lib/server/errors";
import { patchRecord } from "@/lib/server/record-schema";
import { num, obj, slug, type Validator } from "@/lib/server/validate";

const anyObject: Validator<Record<string, unknown>> = (v, path) => {
  if (typeof v !== "object" || v === null || Array.isArray(v) || !Object.keys(v).length) throw new ApiError("invalid", `${path}: must be an object with at least one field`);
  return v as Record<string, unknown>;
};

/** { baseVersion, patch } -> a new draft version. Whole top-level fields are replaced. */
export const PATCH = route(
  { name: "admin.programmes.update", access: "staff", limit: { max: 60, windowSeconds: 600 }, idempotent: true, maxBody: 400_000 },
  async ({ body, params, db, requestId }) => {
    const id = slug(params.id, "id");
    const { baseVersion, patch } = obj({ baseVersion: num({ min: 1, int: true }), patch: anyObject })(body, "");
    const programme = getProgramme(id);
    if (!programme) throw new ApiError("not_found");
    const { data: latest, error: readError } = await db().from("current_programme_records").select("version, payload").eq("programme_id", id).maybeSingle();
    if (readError) throw fromDb(readError);
    if (!latest) throw new ApiError("not_found");
    if (latest.version !== baseVersion) throw new ApiError("conflict");
    const { data, error } = await db().rpc("save_programme_record", {
      p_payload: patchRecord(latest.payload as ProgrammeRecord, patch),
      p_country: getUniversity(programme.universityId).country,
      p_field: programme.fieldId,
      p_base_version: baseVersion,
      p_request_id: requestId,
    });
    if (error) throw fromDb(error);
    return { data: { id: data.id, programmeId: data.programme_id, version: data.version, status: data.status } };
  },
);
