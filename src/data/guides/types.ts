import type { Locale } from "@/i18n/config";

export type GuideSection = { heading: string; text?: string[]; list?: string[]; source?: { label: string; url: string } };

/** An example we wrote ourselves, in English, because that is the language students write it in. */
export type GuideExample = {
  intro: string;
  weak?: { label: string; text: string; notes: string[] };
  good: { label: string; text: string; notes: string[] };
};

export type GuideText = {
  title: string;
  /** Shown in search results; at most about 60 characters. */
  searchTitle: string;
  description: string;
  summary: string;
  lead: string;
  sections: GuideSection[];
  example?: GuideExample;
  exercise: { heading: string; text: string };
  mistakes: string[];
};

export type GuideContent = Record<Locale, GuideText>;
