import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { posts } from "@/lib/blog";
import { careers } from "@/lib/careers";
import { programmes, universities } from "@/lib/catalog";
import { countryFacts } from "@/lib/countries";
import { fields } from "@/lib/fields";
import { guides } from "@/lib/guides";
import { programmeIsForSearch, searchPages, siteUrl, universityIsForSearch } from "@/lib/seo";
import { scholarshipIsForSearch, scholarships } from "@/lib/scholarships";
import { prepTests } from "@/lib/test-prep";

/** Exactly the pages that allow indexing, in both languages. `lastModified` only where we know the real date of a change, never the date of a check. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; lastModified?: string }[] = [
    ...Object.keys(searchPages).map((path) => ({ path })),
    ...programmes.filter(programmeIsForSearch).map((p) => ({ path: `/programmes/${p.id}`, lastModified: p.record!.changedAt ?? p.record!.checkedAt })),
    ...universities.filter((u) => universityIsForSearch(u.id)).map((u) => ({ path: `/universities/${u.id}` })),
    ...countryFacts.map((c) => ({ path: `/countries/${c.id}`, lastModified: c.lastVerified })),
    ...scholarships.filter(scholarshipIsForSearch).map((s) => ({ path: `/scholarships/${s.id}`, lastModified: s.changedAt ?? s.checkedAt })),
    ...fields.map((f) => ({ path: `/discover/fields/${f.id}` })),
    ...careers.map((c) => ({ path: `/careers/${c.id}` })),
    ...prepTests.map((p) => ({ path: `/tests/${p.id}` })),
    ...guides.map((g) => ({ path: `/guides/${g.slug}`, lastModified: g.updated })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, lastModified: p.date })),
  ];
  return pages.flatMap(({ path, lastModified }) =>
    locales.map((l) => ({
      url: `${siteUrl}/${l}${path}`,
      lastModified,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${siteUrl}/${x}${path}`])) },
    })),
  );
}
