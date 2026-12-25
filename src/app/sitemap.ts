import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { posts } from "@/lib/blog";
import { careers } from "@/lib/careers";
import { programmes, universities } from "@/lib/catalog";
import { countryFacts } from "@/lib/countries";
import { fields } from "@/lib/fields";
import { programmeIsForSearch, searchPages, siteUrl, universityIsForSearch } from "@/lib/seo";
import { prepTests } from "@/lib/test-prep";

/** Exactly the pages that allow indexing, in both languages. `lastModified` only where we know the real date. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; lastModified?: string }[] = [
    ...Object.keys(searchPages).map((path) => ({ path })),
    ...programmes.filter(programmeIsForSearch).map((p) => ({ path: `/programmes/${p.id}`, lastModified: p.record!.checkedAt })),
    ...universities.filter((u) => universityIsForSearch(u.id)).map((u) => ({ path: `/universities/${u.id}` })),
    ...countryFacts.map((c) => ({ path: `/countries/${c.id}`, lastModified: c.lastVerified })),
    ...fields.map((f) => ({ path: `/discover/fields/${f.id}` })),
    ...careers.map((c) => ({ path: `/careers/${c.id}` })),
    ...prepTests.map((p) => ({ path: `/tests/${p.id}` })),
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
