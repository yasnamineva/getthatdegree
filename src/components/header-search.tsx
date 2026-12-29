"use client";

import { useRouter } from "next/navigation";
import { useRef, type FormEvent } from "react";
import { useLocale, useT } from "@/i18n/client";

function SearchIcon({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  );
}

/**
 * Programme search. In the bar it is an icon that opens over the links on hover, on focus and while it holds text;
 * in the phone menu it is a full field. A plain GET form, so it also works before the scripts load.
 */
export function HeaderSearch({ expanding = false, autoFocus = false, onSearch, className = "" }: { expanding?: boolean; autoFocus?: boolean; onSearch?: () => void; className?: string }) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const field = input.current!;
    const q = field.value.trim();
    // A tap on the closed icon opens the field.
    if (!q) return field.focus();
    router.push(`/${locale}/universities?q=${encodeURIComponent(q)}`);
    field.value = "";
    field.blur();
    onSearch?.();
  }

  const field = <input ref={input} type="search" name="q" maxLength={100} autoComplete="off" autoFocus={autoFocus} aria-label={t("Search programmes")} placeholder={t("Programme, university, city")} className={expanding ? "header-search-input" : "min-w-0 flex-1 rounded-full bg-transparent px-5 text-base placeholder:text-muted"} />;

  return expanding ? (
    <form action={`/${locale}/universities`} role="search" onSubmit={submit} className={`header-search ${className}`}>
      <div className="header-search-pill">
        {field}
        <button type="submit" aria-label={t("Search")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"><SearchIcon /></button>
      </div>
    </form>
  ) : (
    <form action={`/${locale}/universities`} role="search" onSubmit={submit} className={`flex rounded-full border border-control bg-white p-1 ${className}`}>
      {field}
      <button type="submit" aria-label={t("Search")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white"><SearchIcon /></button>
    </form>
  );
}

export { SearchIcon };
