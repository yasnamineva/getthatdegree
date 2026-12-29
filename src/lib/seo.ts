// The one place that decides what search engines may index, and what they see.
// Metadata, the sitemap and robots.txt all read from here, so they can't disagree.
//
// A page is offered to search only when it answers a question by itself.
// Personal tools, and programmes we hold too little official information for,
// stay open to visitors but carry noindex.

import type { Metadata } from "next";
import { locales, type Locale } from "@/i18n/config";
import type { T } from "@/i18n/translate";
import { programmes } from "@/lib/catalog";
import { siteName } from "@/lib/site";
import type { Programme } from "@/lib/types";

/** Without the variable a published build still points search engines to the real address. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://getthatdegree.com" : "http://localhost:3000");

/** Static pages for search, with the description shown in results. Every other static page is noindex. */
export const searchPages: Record<string, string> = {
  "": "Search university programmes in Bulgaria and abroad by country, fee and deadline, with links to the official pages.",
  "/universities": "Search programmes by country, field, language, yearly fee and deadline. Fees and dates come from official university pages, with the date we checked them.",
  "/countries": "Compare countries for university: tuition for EU citizens, living costs, teaching languages and when to apply.",
  "/scholarships": "Scholarships, grants and loans for Bulgarian students, in Bulgaria and abroad: who can apply, how much, documents and deadlines from the official pages.",
  "/scholarships/uk-eu-discounts": "UK universities that lower their fees for EU students in 2027/28: how much, who qualifies and what you pay, from the official pages.",
  "/guides": "Guides to the motivation letter, CV, portfolio, UCAS statement, recommendation, interview and scholarship essay, with examples and exercises.",
  "/discover": "A free interest quiz of 48 statements that suggests study fields, careers and real programmes.",
  "/careers": "Explore careers, the tasks they involve, how AI may change them and what to study to get there.",
  "/tests": "Matura dates in 2027, which maturas Bulgarian universities count, and the language certificates and entrance exams for studying abroad.",
  "/nextsteps": "Every step for students finishing school in Bulgaria in 2027: maturas, rankings and entrance exams, and how to apply in 21 countries abroad.",
  "/diploma-translation": "Which countries want an apostille or a certified translation of a Bulgarian diploma, in what order to do it, how long it takes and what it costs.",
  "/keytopics": "The six things every applicant needs to get right: choosing, requirements, documents, deadlines, tests and money.",
  "/money": "Work out what a degree costs: tuition, rent, food and one-off expenses, compared with your family budget.",
  "/wizard": "Answer a few questions about place, budget and grades, and see which programmes fit and why.",
  "/packages": "What GetThatDegree packages include, what they cost and what stays free.",
  "/advisers": "How our advisers help with a shortlist, a strategy or a specific question, and what they don't do.",
  "/contact": "Ask a question about applying, report a mistake or suggest a partnership. Free, by email, in Bulgarian or English.",
  "/why": "How GetThatDegree works: official sources, automatic checklists and people where they add real value.",
  "/about": "Who we are and how we collect, check and update admissions information.",
  "/blog": "Practical guides to choosing universities, preparing documents and planning deadlines.",
  "/counsellor": "A free dashboard for school counsellors: every student's applications, deadlines and risks in one place.",
  "/score": "Work out your admission score for Bulgarian universities from your Matura and diploma grades, using each university's published formula.",
  "/schools": "Run a free pilot at your school: students plan applications in Bulgaria and abroad, and counsellors see every deadline.",
  "/independence": "Who pays GetThatDegree, what we never accept from universities, and how programmes are ordered in search.",
  "/privacy": "What data GetThatDegree keeps, why, for how long, and how to download or delete it.",
  "/terms": "The rules for using GetThatDegree.",
  "/refunds": "When and how you can get your money back.",
  "/accessibility": "How accessible GetThatDegree is, and how to report a problem.",
};

/** Enough official facts to answer "can I get in, what does it cost, when do I apply" better than a list entry would. */
export function programmeIsForSearch(p: Programme) {
  const r = p.record;
  if (!r || r.activeForIntake === false) return false;
  const requirements = r.requirements.filter((x) => x.status === "sourced" && x.type !== "document").length;
  const fee = r.fees.some((f) => f.status === "sourced" && f.amount !== null);
  const date = r.dates.some((d) => d.status === "confirmed" && d.date);
  return requirements >= 2 && (fee || date);
}

/** With one programme, a university page would mostly repeat that programme's page. */
export const universityIsForSearch = (id: string) => programmes.filter((p) => p.universityId === id && programmeIsForSearch(p)).length >= 2;

/** Titles and descriptions; `index` defaults to whether the path is listed above. */
export function pageMeta(t: T, locale: Locale, path: string, title: string, options: { description?: string; index?: boolean } = {}): Metadata {
  const index = options.index ?? path in searchPages;
  const description = options.description ?? (path in searchPages ? t(searchPages[path]) : undefined);
  const url = `/${locale}${path}`;
  return {
    // The site name only fits after a short title; results cut off around 60 characters.
    title: path === "" || title.length > 45 ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      // Both languages show the same facts, so they are indexed or left out together.
      ...(index ? { languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])), "x-default": `/en${path}` } } : {}),
    },
    ...(index ? { openGraph: { title, description, url, siteName, locale: locale === "bg" ? "bg_BG" : "en_GB", type: "website" as const, images: [{ url: "/share.png", width: 1200, height: 630, alt: siteName }] } } : { robots: { index: false, follow: true } }),
  };
}
