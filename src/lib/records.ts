// Sourced programme records, one JSON file per research region. This is the
// only place admissions values may come from: a programme without a record
// shows its requirements, fees and dates as "not verified yet".

import bgA from "@/data/records/bg-a.json";
import bgB from "@/data/records/bg-b.json";
import bgC from "@/data/records/bg-c.json";
import bgD from "@/data/records/bg-d.json";
import bulgaria2 from "@/data/records/bulgaria-2.json";
import dachBulgaria from "@/data/records/dach-bulgaria.json";
import europe2 from "@/data/records/europe-2.json";
import netherlands from "@/data/records/netherlands.json";
import overseas from "@/data/records/overseas.json";
import southNorth from "@/data/records/south-north.json";
import ukIreland from "@/data/records/uk-ireland.json";
import ukMasters from "@/data/records/uk-masters.json";
import wNl from "@/data/records/w-nl.json";
import wNl2 from "@/data/records/w-nl2.json";
import wVia from "@/data/records/w-via.json";
import wUcasNl from "@/data/records/w-ucas-nl.json";
import wJan from "@/data/records/w-jan.json";
import wTr from "@/data/records/w-tr.json";
import wUk from "@/data/records/w-uk.json";
import wNordic from "@/data/records/w-nordic.json";
import wDach from "@/data/records/w-dach.json";
import wSouth from "@/data/records/w-south.json";
import wBg from "@/data/records/w-bg.json";
import wPl from "@/data/records/w-pl.json";
import wHu from "@/data/records/w-hu.json";
import wGr from "@/data/records/w-gr.json";
import wPt from "@/data/records/w-pt.json";
import wNo from "@/data/records/w-no.json";
import wEu from "@/data/records/w-eu.json";
import wOv from "@/data/records/w-ov.json";
import fx from "@/data/fx.json";
import type { DateType, FeeRecord, ProgrammeRecord } from "@/lib/evidence";
import type { Deadline, DeadlineKind, EntryRequirements, LanguageTestId } from "@/lib/types";

export const records = [...netherlands, ...ukIreland, ...dachBulgaria, ...southNorth, ...bulgaria2, ...europe2, ...ukMasters, ...overseas, ...bgA, ...bgB, ...bgC, ...bgD, ...wNl, ...wUk, ...wNordic, ...wDach, ...wSouth, ...wBg, ...wPl, ...wHu, ...wGr, ...wPt, ...wNo, ...wEu, ...wOv, ...wNl2, ...wVia, ...wUcasNl, ...wJan, ...wTr] as unknown as ProgrammeRecord[];

const byProgramme = new Map(records.map((r) => [r.programmeId, r]));

export const getRecord = (programmeId: string) => byProgramme.get(programmeId);

export const exchangeRates = fx as { source: string; url: string; date: string; perEur: Record<string, number> };

/** Whole euros; null when we hold no dated rate for the currency. */
export function toEur(amount: number, currency: string): number | null {
  if (currency === "EUR") return amount;
  const rate = exchangeRates.perEur[currency];
  return rate ? Math.round(amount / rate) : null;
}

/** The sourced tuition fee that applies to a Bulgarian citizen, if we found one. */
export function tuitionFee(record: ProgrammeRecord | undefined): FeeRecord | undefined {
  return record?.fees.find((f) => f.kind === "tuition" && f.appliesToBulgarian === true && f.amount !== null && f.status === "sourced");
}

function perYear(fee: FeeRecord | undefined, durationYears: number | null): number | null {
  if (!fee || fee.amount === null || !fee.currency) return null;
  const yearly =
    fee.period === "year" ? fee.amount : fee.period === "semester" ? fee.amount * 2 : fee.period === "total" && durationYears ? fee.amount / durationYears : null;
  const eur = yearly === null ? null : toEur(yearly, fee.currency);
  return eur === null ? null : Math.round(eur);
}

export const yearlyTuitionEur = (record: ProgrammeRecord | undefined) => perYear(tuitionFee(record), record?.durationYears ?? null);

const deadlineKinds: Partial<Record<DateType, DeadlineKind>> = {
  application_close: "application",
  document_upload: "documents",
  scholarship: "scholarship",
  test_booking: "exam",
};

/** Only dates an official page confirms for this exact intake; everything else stays an open question. */
export function confirmedDeadlines(record: ProgrammeRecord | undefined): Deadline[] {
  return (record?.dates ?? []).flatMap((d) => {
    const kind = deadlineKinds[d.type];
    const source = d.evidence[0];
    if (!kind || !d.date || d.status !== "confirmed" || !source) return [];
    return [
      {
        id: d.id,
        label: d.label,
        date: d.date,
        kind,
        time: d.time,
        timezone: d.timezone,
        academicYear: d.academicYear,
        intake: d.intake,
        applicantCategory: d.applicantCategory,
        sourceUrl: source.url,
        checkedAt: source.checkedAt,
      },
    ];
  });
}

/** Machine-comparable entry requirements, built only from sourced mandatory rows. */
export function entryFrom(record: ProgrammeRecord | undefined): EntryRequirements | undefined {
  if (!record) return undefined;
  const entry: EntryRequirements = {};
  for (const r of record.requirements) {
    if (r.status !== "sourced" || r.mandatory !== "required") continue;
    if (r.value?.minGradeBg !== undefined) entry.minGradeBg = r.value.minGradeBg;
    if (r.value?.subjects?.length) entry.requiredSubjects = [...(entry.requiredSubjects ?? []), ...r.value.subjects];
    if (r.value?.languageTests?.length)
      entry.languageTests = r.value.languageTests.map((l) => ({ test: l.test as LanguageTestId, min: l.min }));
    if (r.type === "admission_test") entry.admissionTests = [...(entry.admissionTests ?? []), r.value?.admissionTest ?? r.summary];
    if (r.type === "interview") entry.interview = true;
    if (r.type === "portfolio") entry.portfolio = true;
    if (r.type === "selection") entry.numerusFixus = true;
  }
  return entry;
}

export const documentRequirements = (record: ProgrammeRecord | undefined) =>
  (record?.requirements ?? []).filter((r) => r.type === "document" && r.status === "sourced");
