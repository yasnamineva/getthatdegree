import type { T } from "@/i18n/translate";

/** The official name as the university writes it. Bulgarian names appear in English on the English pages. */
export const programmeName = (p: { name: string }, t: T) => (/\p{Script=Cyrillic}/u.test(p.name) ? t(p.name) : p.name);
