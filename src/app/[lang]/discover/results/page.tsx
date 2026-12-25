import type { Metadata } from "next";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { DiscoverResults } from "./discover-results";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/discover/results", t("Your interest profile"));
}

export default function DiscoverResultsPage() {
  return <DiscoverResults />;
}
