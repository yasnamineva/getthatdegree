import type { Metadata } from "next";
import { CvBuilder } from "./cv-builder";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/studio/cv", t("CV builder"));
}

export default function CvPage() {
  return (
    <section className="!bg-sand">
      <div className="mx-auto max-w-[1280px] px-5 py-10 md:py-14">
        <CvBuilder />
      </div>
    </section>
  );
}
