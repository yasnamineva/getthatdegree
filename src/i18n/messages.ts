import type { Locale } from "./config";
import type { Messages } from "./translate";
import bg from "./bg";
import en from "./en";

// English is the source language; its dictionary only holds names our records keep in Bulgarian.
const dictionaries: Record<Locale, Messages> = { en, bg };

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale];
}
