export function formatRange([min, max]: [number, number], locale = "en") {
  const n = (value: number) => value.toLocaleString(locale === "bg" ? "bg-BG" : "en-GB");
  const eur = (value: string) => (locale === "bg" ? `${value} EUR` : `EUR ${value}`);
  if (max === 0) return locale === "bg" ? "Без такса" : "No tuition";
  if (min === max) return eur(n(min));
  return eur(`${n(min)}–${n(max)}`);
}

export const englishLabels = { many: "Many", some: "Some", few: "Few" } as const;

export const routeLabels: Record<string, string> = {
  "bg-direct": "Direct to Bulgarian universities",
  ucas: "UCAS",
  studielink: "Studielink",
  "uni-assist": "uni-assist",
  "de-direct": "University portals",
  universitaly: "Universitaly",
  optagelse: "optagelse.dk",
  dreamapply: "DreamApply",
  "eu-direct": "University or national portal",
  "common-app": "Common App",
  ouac: "OUAC",
  "intl-direct": "Direct international application",
};
