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
      sections={[
        { heading: "Before payments start", text: "No payments are taken at the moment. These rules will apply once packages can be bought." },
        { heading: "Right of withdrawal", text: "Consumer withdrawal rights apply as required by EU and Bulgarian law." },
        { heading: "Delivered services", text: "Refunds take into account services already delivered, such as completed consultations and reviews." },
        { heading: "Deferral", text: "If you defer your studies, a defined extension policy applies instead of a refund." },
      ]}
    />
  );
}
