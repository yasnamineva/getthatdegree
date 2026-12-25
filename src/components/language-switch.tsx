"use client";

import NextLink from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useLocale } from "@/i18n/client";
import { localeNames, locales, stripLocale } from "@/i18n/config";

const short = { bg: "БГ", en: "EN" } as const;

function Switch({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const pathname = stripLocale(usePathname());
  const query = useSearchParams().toString();
  const other = locales.find((l) => l !== locale)!;
  const target = `/${other}${pathname === "/" ? "" : pathname}${query ? `?${query}` : ""}`;

  return (
    <NextLink
      href={target}
      hrefLang={other}
      lang={other}
      title={localeNames[other]}
      aria-label={localeNames[other]}
      // Remember the choice so the proxy sends returning visitors to it.
      onClick={() => {
        document.cookie = `uniplatform-locale=${other}; path=/; max-age=31536000; samesite=lax`;
      }}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap h-9 rounded-full px-2.5 text-[15px] font-semibold transition-colors hover:bg-white/15 ${className}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4">
        <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
      </svg>
      {short[other]}
    </NextLink>
  );
}

/** Links to the same page in the other language. */
export function LanguageSwitch(props: { className?: string }) {
  return (
    <Suspense fallback={<span className="inline-block w-12" />}>
      <Switch {...props} />
    </Suspense>
  );
}
