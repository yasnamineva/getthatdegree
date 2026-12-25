"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { localizePath, type Locale } from "./config";
import { makeT, type Messages } from "./translate";

const I18nContext = createContext<{ locale: Locale; messages: Messages }>({ locale: "en", messages: {} });

export function I18nProvider({ locale, messages, children }: { locale: Locale; messages: Messages; children: ReactNode }) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useLocale() {
  return useContext(I18nContext).locale;
}

/** `t()` for Client Components. */
export function useT() {
  const { messages } = useContext(I18nContext);
  return useMemo(() => makeT(messages), [messages]);
}

/** Locale-prefixed path builder, e.g. for router.push. */
export function useHref() {
  const locale = useLocale();
  return (path: string) => localizePath(path, locale);
}
