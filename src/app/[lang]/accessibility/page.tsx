import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/accessibility", t("Accessibility Statement"));
}

export default function AccessibilityPage() {
  return (
    <LegalPage
      title="Accessibility Statement"
      sections={[
        { heading: "Our commitment", text: "We aim to meet WCAG 2.2 level AA across the platform." },
        { heading: "Feedback", text: "If you find a barrier, tell us through the contact form on the advisers page and we will respond." },
      ]}
    />
  );
}
