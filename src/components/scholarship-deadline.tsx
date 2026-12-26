"use client";

import { useLocale, useT } from "@/i18n/client";
import { daysBetween, formatDate } from "@/lib/format";
import { deadlineOf, type Scholarship } from "@/lib/scholarships";
import { useToday } from "@/lib/use-today";

/** The deadline as a sentence. Until the browser knows today's date it only states dates, never "open" or "passed". */
export function DeadlineText({ scholarship }: { scholarship: Pick<Scholarship, "id" | "dates" | "basis"> }) {
  const t = useT();
  const locale = useLocale();
  const today = useToday();
  const d = deadlineOf(scholarship as Scholarship, today ?? "0000-01-01");
  if (d.kind === "waiting") return t("The last deadline was {date}. The next one isn't published yet.", { date: formatDate(d.last, locale) });
  if (d.kind === "unknown" && scholarship.basis === "automatic") return t("No separate deadline: apply for the course");
  if (d.kind === "unknown") return t("No date on the official page we read");
  if (d.kind === "passed") return t("Passed on {date}", { date: formatDate(d.date, locale) });
  const days = today ? daysBetween(today, d.date) : null;
  const date = formatDate(d.date, locale);
  if (days === 0) return t("{date}, today", { date });
  return days !== null && days <= 60 ? (days === 1 ? t("{date}, in 1 day", { date }) : t("{date}, in {n} days", { date, n: days })) : date;
}
