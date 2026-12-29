import en from "@/i18n/en";
import type { Metadata, Viewport } from "next";
import { Onest, Playfair_Display } from "next/font/google";
import { AssistantLoader } from "@/components/assistant-loader";
import { OfflinePlan } from "@/components/install-app";
import { MotionObserver } from "@/components/motion-observer";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { VisitCounter } from "@/components/visit-counter";
import { I18nProvider } from "@/i18n/client";
import { AuthProvider } from "@/lib/auth";
import { locales } from "@/i18n/config";
import { BulgarianProvider } from "@/i18n/providers";
import { getLocale, getT } from "@/i18n/server";
import { features } from "@/lib/features";
import { siteUrl } from "@/lib/seo";
import "../globals.css";

const onest = Onest({ variable: "--font-onest", subsets: ["latin", "cyrillic"] });
const playfair = Playfair_Display({ variable: "--font-playfair", style: ["normal", "italic"], subsets: ["latin", "cyrillic"] });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#1d4e89" };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: t("GetThatDegree — University admissions, organised"),
      template: "%s · GetThatDegree",
    },
    appleWebApp: { capable: true, title: "GetThatDegree", statusBarStyle: "default" },
    description: t("Find the right universities, understand requirements, organise documents and manage every deadline in one place."),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  const page = (
    <AuthProvider>
      <SiteHeader />
      <main className="flex-1 overflow-x-clip bg-background">{children}</main>
      <SiteFooter />
      <MotionObserver />
      <OfflinePlan />
      {features.aiChat && <AssistantLoader />}
      {process.env.COUNT_VISITS === "1" && <VisitCounter />}
    </AuthProvider>
  );
  return (
    <html lang={locale} className={`${onest.variable} ${playfair.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {locale === "bg" ? <BulgarianProvider>{page}</BulgarianProvider> : <I18nProvider locale={locale} messages={en}>{page}</I18nProvider>}
      </body>
    </html>
  );
}
