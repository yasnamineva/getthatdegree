"use client";

import { getProgramme } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { earliestDeadline } from "@/lib/matching";
import { useToday } from "@/lib/use-today";
import { useLocale, useT } from "@/i18n/client";

/** The next confirmed date, worked out in the browser so a past one is never shown as upcoming. */
export function NextDeadline({ programmeId }: { programmeId: string }) {
  const t = useT();
  const locale = useLocale();
  const today = useToday();
  const programme = getProgramme(programmeId);
  if (!today || !programme) return null;
  const next = earliestDeadline(programme, today);
  return <> · {next ? t("next deadline {date}", { date: formatDate(next.date, locale) }) : programme.deadlines.length ? t("the dates we found have passed") : t("deadline not verified yet")}</>;
}
