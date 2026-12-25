"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { localizePath } from "@/i18n/config";
import { useLocale } from "@/i18n/client";

/** next/link that keeps the visitor in their language. Use it for every internal link. */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  return <NextLink {...props} href={typeof href === "string" ? localizePath(href, locale) : href} />;
}
