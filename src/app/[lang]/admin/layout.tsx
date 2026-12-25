import type { Metadata } from "next";
import { getT } from "@/i18n/server";

// Staff only: kept out of search and out of the navigation. The pages do the
// access check themselves (see gate.tsx); this layout guards nothing.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Data review"), robots: { index: false, follow: false } };
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
