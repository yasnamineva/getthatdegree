import { lang } from "next/root-params";
import { defaultLocale, hasLocale, localizePath, type Locale } from "./config";
import { getMessages } from "./messages";
import { makeT } from "./translate";

/** Current locale in Server Components, read from the [lang] root segment. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  return hasLocale(value) ? value : defaultLocale;
}

/** `t()` for Server Components: `const t = await getT(); t("Packages")`. */
export async function getT() {
  return makeT(getMessages(await getLocale()));
}

export async function href(path: string) {
  return localizePath(path, await getLocale());
}
