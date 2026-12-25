import type { Metadata } from "next";
import { Suspense } from "react";
import { Editor } from "./editor";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/studio/write", t("Writing Studio"));
}

export default function WritePage() {
  return (
    <section className="!bg-sand">
      <div className="mx-auto max-w-[1180px] px-5 py-10 md:py-14">
        <Suspense fallback={<div className="h-[640px] animate-pulse rounded-[18px] bg-white/60" />}>
          <Editor />
        </Suspense>
      </div>
    </section>
  );
}
