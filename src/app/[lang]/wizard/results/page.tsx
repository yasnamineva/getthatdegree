import type { Metadata } from "next";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { Results } from "./results";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/wizard/results", t("Your matches"));
}

export default function ResultsPage() {
  return <Results />;
}
