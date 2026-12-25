"use client";

import type { ReactNode } from "react";
import bg from "./bg";
import { I18nProvider } from "./client";

export default function BgProvider({ children }: { children: ReactNode }) {
  return (
    <I18nProvider locale="bg" messages={bg}>
      {children}
    </I18nProvider>
  );
}
