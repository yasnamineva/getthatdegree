import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { Dashboard } from "./dashboard";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/dashboard", t("Dashboard"));
}

export default function DashboardPage() {
  return (
    <div className="!bg-sand">
      <Container className="py-12 md:py-16">
        <Dashboard />
      </Container>
    </div>
  );
}
