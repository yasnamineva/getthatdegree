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
      lead={"We want everyone to be able to use GetThatDegree. We build it to meet WCAG 2.2, level AA."}
      sections={[
        { heading: "What we do", points: [
          "The site can be used with a keyboard, and the element you are on is marked.",
          "Pages have headings, labels and text that a screen reader can read.",
          "Movement stops if you've asked your device for less motion.",
          "You can enlarge the text in your browser.",
        ] },
        { heading: "What we haven't checked", text: "No outside expert has tested the site, and we haven't tested every page with a screen reader. Some pages may still have barriers. University websites and PDF files we link to are outside our control." },
        { heading: "Found a barrier?", text: "Write to us at the address below. Tell us which page it is and what didn't work." },
      ]}
    />
  );
}
