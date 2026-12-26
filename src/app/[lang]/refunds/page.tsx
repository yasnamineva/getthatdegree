import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/refunds", t("Refund Policy"));
}

export default function RefundsPage() {
  return (
    <LegalPage
      title="Refund Policy"
      lead={"We don't take payments at the moment, so there is nothing to refund. If someone asks you to pay for GetThatDegree today, don't pay: it isn't us."}
      sections={[
        { heading: "When payments start", text: "The full rules will be here and beside the payment button before the first sale. By EU law they will include at least this:", points: [
          "You can change your mind within 14 days of buying, without giving a reason.",
          "You'll be able to withdraw with a button on the site.",
          "We'll return the money within 14 days of hearing from you, in the way you paid.",
          "If you asked us to start a service during those 14 days, you pay only for the part already done.",
          "If a service was fully completed with your agreement, you can no longer withdraw from it.",
        ] },
        { heading: "Fees you pay to others", text: "Application fees, exams, translations, visas and deposits go straight to the university or company concerned. Ask them for a refund." },
      ]}
    />
  );
}
