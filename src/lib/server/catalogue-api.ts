// Public read model for /api/v1/programmes. Null always means "not verified
// yet"; `hasRecord: false` means we hold no sourced data for the programme.

import { getProgramme, getUniversity, programmes } from "@/lib/catalog";
import { effectiveDateStatus, isStaleDate, isStaleRecord } from "@/lib/evidence";
import type { Programme } from "@/lib/types";
import { ApiError } from "./errors";
import { nextCursor, pageParams } from "./validate";

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const summary = (p: Programme, today: string) => {
  const u = getUniversity(p.universityId);
  return {
    id: p.id,
    name: p.name,
    university: { id: u.id, name: u.name, city: u.city, country: u.country },
    level: p.level,
    fieldId: p.fieldId,
    language: p.language,
    durationYears: p.durationYears,
    intake: p.intake,
    tuitionEurPerYear: p.tuitionEurPerYear,
    nextConfirmedDeadline: p.deadlines.filter((d) => d.kind === "application" && d.date >= today).map((d) => d.date).sort()[0] ?? null,
    officialUrl: p.sourceUrl,
    status: p.status,
    checkedAt: p.lastVerified,
    stale: p.lastVerified ? isStaleRecord(p.lastVerified, today) : null,
    hasRecord: Boolean(p.record),
  };
};

export function searchProgrammes(params: URLSearchParams, today: string) {
  const page = pageParams(params);
  const filter = (name: string, max = 80) => {
    const v = params.get(name)?.trim();
    if (v && v.length > max) throw new ApiError("invalid", `${name}: can be at most ${max} characters`);
    return v ? fold(v) : undefined;
  };
  const country = filter("country");
  const field = filter("field");
  const level = filter("level");
  const language = filter("language");
  const q = filter("q");
  const hasRecord = params.get("hasRecord");
  if (level && level !== "bachelor" && level !== "master") throw new ApiError("invalid", "level: must be one of bachelor, master");
  if (hasRecord && hasRecord !== "true" && hasRecord !== "false") throw new ApiError("invalid", "hasRecord: must be true or false");

  const found = programmes.filter((p) => {
    const u = getUniversity(p.universityId);
    return (
      (!country || fold(u.country) === country) &&
      (!field || p.fieldId === field || fold(p.field) === field) &&
      (!level || p.level === level) &&
      (!language || fold(p.language).split(" / ").includes(language)) &&
      (!hasRecord || Boolean(p.record) === (hasRecord === "true")) &&
      (!q || fold(`${p.name} ${u.name} ${u.city} ${p.field}`).includes(q))
    );
  });
  return {
    data: found.slice(page.offset, page.offset + page.limit).map((p) => summary(p, today)),
    page: { limit: page.limit, nextCursor: nextCursor(page, found.length), total: found.length },
  };
}

const known = (id: string) => {
  const programme = getProgramme(id);
  if (!programme) throw new ApiError("not_found");
  return programme;
};

export function programmeDetail(id: string, today: string) {
  const p = known(id);
  const r = p.record;
  return {
    ...summary(p, today),
    officialTitle: r?.officialTitle ?? null,
    award: r?.award ?? null,
    campus: r?.campus ?? null,
    studyMode: r?.studyMode ?? null,
    academicYear: r?.academicYear ?? null,
    activeForIntake: r?.activeForIntake ?? null,
    admissionsUrl: r?.admissionsUrl ?? null,
    applicationPortal: r?.applicationPortal ?? null,
    scholarshipsUrl: r?.scholarshipsUrl ?? null,
    fees: r?.fees ?? [],
    confidence: r?.confidence ?? "unknown",
    unresolvedQuestions: r?.unresolvedQuestions ?? [],
  };
}

const basis = (p: Programme, today: string) => ({
  programmeId: p.id,
  hasRecord: Boolean(p.record),
  status: p.status,
  officialUrl: p.record?.admissionsUrl ?? p.sourceUrl,
  checkedAt: p.lastVerified,
  stale: p.lastVerified ? isStaleRecord(p.lastVerified, today) : null,
});

export function programmeRequirements(id: string, today: string) {
  const p = known(id);
  return { ...basis(p, today), requirements: p.record?.requirements ?? [] };
}

/** Dates grouped by intake and applicant category, because a date without those means nothing. */
export function programmeIntakes(id: string, today: string) {
  const p = known(id);
  const groups = new Map<string, { academicYear: string; intake: string; applicantCategory: string; dates: unknown[] }>();
  for (const d of p.record?.dates ?? []) {
    const key = [d.academicYear, d.intake, d.applicantCategory].join("|");
    const group = groups.get(key) ?? { academicYear: d.academicYear, intake: d.intake, applicantCategory: d.applicantCategory, dates: [] };
    group.dates.push({
      id: d.id,
      label: d.label,
      type: d.type,
      date: d.date,
      time: d.time,
      timezone: d.timezone,
      status: effectiveDateStatus(d, today),
      stale: d.evidence[0] ? isStaleDate(d.evidence[0].checkedAt, today) : null,
      conflict: d.conflict ?? null,
      note: d.note ?? null,
      evidence: d.evidence,
    });
    groups.set(key, group);
  }
  return { ...basis(p, today), activeForIntake: p.record?.activeForIntake ?? null, intakes: [...groups.values()] };
}
