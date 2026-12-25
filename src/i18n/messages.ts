import type { Locale } from "./config";
import type { Messages } from "./translate";
import bg from "./bg";

// English is the source language, so its dictionary is empty.
const dictionaries: Record<Locale, Messages> = { en: {}, bg };

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale];
}
