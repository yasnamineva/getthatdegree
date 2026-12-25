import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/**
 * Filter combinations are endless copies of one page, so crawlers skip them.
 * Pages that must stay out of the index are NOT listed here: they carry noindex,
 * and a crawler has to be able to open a page to see that.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/*/universities?", "/*/compare?", "/*/wizard?"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
