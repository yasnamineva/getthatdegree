export const locales = ["bg", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "bg";

export const localeNames: Record<Locale, string> = { bg: "Български", en: "English" };

export const hasLocale = (value: string | undefined): value is Locale => locales.includes(value as Locale);

/** Prefix an internal path with the locale; leaves external and already-prefixed paths alone. */
export function localizePath(path: string, locale: string) {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (locales.some((l) => path === `/${l}` || path.startsWith(`/${l}/`) || path.startsWith(`/${l}#`) || path.startsWith(`/${l}?`))) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Remove the locale prefix, e.g. for active-link checks. */
export function stripLocale(pathname: string) {
  const match = pathname.match(/^\/(bg|en)(?=\/|$)/);
  return match ? pathname.slice(match[0].length) || "/" : pathname;
}
