import type { T } from "@/i18n/translate";
import { universities } from "@/lib/catalog";

const bulgarian = new Set(universities.filter((u) => u.country === "Bulgaria").map((u) => u.name));

/** Bulgarian universities are named in the page's language; foreign ones keep the name on their own sites, which students need when they apply. */
export const uniName = (name: string, t: T) => (bulgarian.has(name) ? t(name) : name);
