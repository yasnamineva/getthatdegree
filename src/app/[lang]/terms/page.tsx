import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/terms", t("Terms of Service"));
}

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      lead={"These are the rules for using GetThatDegree. They are short because the site is free and sells nothing at the moment."}
      sections={[
        { heading: "What the site does", text: "It helps you find programmes and scholarships, compare them and plan your applications. We are not a university, an admissions office or an agent of one. You send your applications yourself." },
        { heading: "Price", text: "Everything you can use now is free. The prices on the Packages page are plans. You can't buy anything yet, and choosing a package creates no contract and no debt." },
        { heading: "Check before you decide", text: "We take facts from official pages, read them again at least once a month and show the source and date. Pages change and we can make mistakes. Before you apply, pay or miss a deadline, check the official page. If it says something different, the official page is right." },
        { heading: "No guarantee of admission", text: "Only universities decide who gets in, and only funders decide who gets a scholarship. Matches and scores on this site are estimates, not promises. We don't give legal, visa or financial advice." },
        { heading: "Who pays us", text: "Nobody pays us at the moment. We never take money from universities for a place in the results, a recommendation or a student." },
        { heading: "Your texts", text: "What you write here is yours. It stays in your browser. Keep your own copy of anything important." },
        { heading: "Fair use", text: "Please don't:", points: [
          "try to break the site, get around its security or overload it;",
          "copy the whole catalogue or sell it as your own;",
          "use the site to deceive a university or another person.",
        ] },
        { heading: "Names, logos and photos", text: "Names of universities belong to them. Showing one doesn't mean it works with us or supports us. The authors and licences of the photos are on the Photo credits page." },
        { heading: "Our responsibility", text: "We run the site with care, but we can't promise that it is always available or free of mistakes. Nothing here limits rights that the law gives you or our liability where the law doesn't allow it to be limited." },
        { heading: "Changes to these rules", text: "We may change these rules, for example when payments start. The date at the top shows the last change. Paid services will have their own terms, which you'll see before you pay." },
        { heading: "Law and complaints", text: "Bulgarian law applies. If you live in another EU country, you also keep the consumer protection of that country. For consumer complaints in Bulgaria, contact:", links: [{ label: "Commission for Consumer Protection", href: "https://kzp.bg/" }] },
      ]}
    />
  );
}
