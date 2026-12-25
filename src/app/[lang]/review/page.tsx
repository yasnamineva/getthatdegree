import type { Metadata } from "next";
import { Suspense } from "react";
import { getT } from "@/i18n/server";
import { Reviewer } from "./reviewer";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Review a draft"), robots: { index: false, follow: false } };
}

export default function ReviewPage() {
  return (
    <section className="!bg-sand">
      <div className="mx-auto max-w-[1180px] px-5 py-10 md:py-14">
        <Suspense fallback={<div className="h-[640px] animate-pulse rounded-[18px] bg-white/60" />}>
          <Reviewer />
        </Suspense>
      </div>
    </section>
  );
}
