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
      sections={[
        { heading: "The service", text: "GetThatDegree provides tools, information and optional adviser services to help students manage university applications." },
        { heading: "Free use and packages", text: "Searching, matching and planning are free, including application plans for Bulgaria and one other country at a time. Plus and Guided are optional one-time purchases valid for one admissions cycle, normally up to 12 months. Moving from Plus to Guided costs the difference between the two prices. No payments are taken at the moment." },
        { heading: "Who pays us", text: "Only students, parents or guardians pay us, and only for optional packages and adviser services. We do not accept payment from universities for being listed, for their position in results, for recommendations or invitations, or for a student's application or enrolment. The page \"Who pays us\" explains this policy and what we would publish before any change." },
        { heading: "No guarantee of admission", text: "Admission decisions are made solely by universities. We do not guarantee any admission outcome." },
        { heading: "Third-party costs", text: "Application fees, exam fees, translations, legalisation, visa fees and deposits are not included unless stated otherwise." },
      ]}
    />
  );
}
