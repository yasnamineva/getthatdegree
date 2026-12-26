// Fixed time zone (UTC) so server and client render identical strings.
// Pass the page's locale ("bg" or "en"); English is the default.

import { hasLocale, type Locale } from "@/i18n/config";

const formats: Record<Locale, { tag: string; month: "long" | "short"; noTuition: string }> = {
  bg: { tag: "bg-BG", month: "long", noTuition: "Без такса (ЕС)" },
  en: { tag: "en-GB", month: "short", noTuition: "No tuition (EU)" },
};
const formatOf = (locale?: string) => formats[hasLocale(locale) ? locale : "en"];

const dateFormats = new Map<string, Intl.DateTimeFormat>();
function formatter(locale: string | undefined, kind: "date" | "month") {
  const { tag, month } = formatOf(locale);
  const key = `${tag}:${kind}`;
  let f = dateFormats.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(
      tag,
      kind === "date" ? { day: "numeric", month, year: "numeric", timeZone: "UTC" } : { month: "long", year: "numeric", timeZone: "UTC" },
    );
    dateFormats.set(key, f);
  }
  return f;
}

export function formatDate(iso: string, locale?: string) {
  return formatter(locale, "date").format(new Date(`${iso}T00:00:00Z`));
}

export function formatMonth(iso: string, locale?: string) {
  return formatter(locale, "month").format(new Date(`${iso}T00:00:00Z`));
}

export function formatNumber(n: number, locale?: string) {
  return Math.round(n).toLocaleString(formatOf(locale).tag);
}

/** Study length: keeps the half year, "3.5" or "3,5". */
export function formatYears(n: number, locale?: string) {
  return n.toLocaleString(formatOf(locale).tag, { maximumFractionDigits: 1 });
}

export function formatEur(amount: number, locale?: string) {
  if (amount === 0) return formatOf(locale).noTuition;
  return `€${formatNumber(amount, locale)}`;
}

export function daysBetween(fromIso: string, toIso: string) {
  return Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 86_400_000);
}
