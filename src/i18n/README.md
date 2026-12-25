# Translating GetThatDegree

Every page lives under `src/app/[lang]/` (`/bg/...`, `/en/...`). `src/proxy.ts` redirects locale-less URLs using the saved cookie, then `Accept-Language`, then Bulgarian.

## How strings are translated

Keys are the **English source strings**. A missing translation falls back to English, so nothing ever breaks.

- **Server Components:** `const t = await getT();` from `@/i18n/server`, then `t("Packages")`. Locale: `await getLocale()`.
- **Client Components:** `const t = useT();` and `const locale = useLocale();` from `@/i18n/client`.
- **Placeholders:** `t("{n} programmes fit you", { n: 9 })`. The dictionary entry keeps `{n}`.
- **Plurals:** use separate keys, e.g. `n === 1 ? t("1 programme") : t("{n} programmes", { n })`.
- **Metadata:** replace `export const metadata = { title: "X" }` with
  `export async function generateMetadata() { const t = await getT(); return { title: t("X") }; }`.
- **Dates and numbers:** `formatDate(iso, locale)`, `formatMonth(iso, locale)` and `formatEur(n, locale)` from `@/lib/format`; `n.toLocaleString(locale === "bg" ? "bg-BG" : "en-GB")`.
- **Data in `src/lib`:**
  - For static labels and descriptions (fields, prompts, routes and so on), keep the English in the data and wrap it at render: `t(field.label)`.
  - Where a lib function builds sentences with numbers, either return `{ key, vars }` or accept a `t` parameter. Don't hard-code Bulgarian in lib files.
- **Links:** always use `@/components/link` (it adds the locale prefix). For `router.push`, use `useHref()` from `@/i18n/client`.
- **Dictionaries:** add entries to your area file in `src/i18n/bg/*.ts`; never put English values in them. See `GLOSSARY.md` for the terms to use.
