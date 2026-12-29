"use client";

import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HeaderSearch, SearchIcon } from "@/components/header-search";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { mainNav, moreNav, moreNavGroups } from "@/lib/site";
import { useAuth } from "@/lib/auth";
import { useStudent } from "@/lib/student-store";
import { useT } from "@/i18n/client";
import { stripLocale } from "@/i18n/config";
import { LanguageSwitch } from "@/components/language-switch";

// Logo on white, sections and programme search on the blue bar.
export function SiteHeader() {
  const fullPathname = usePathname();
  const pathname = stripLocale(fullPathname);
  const t = useT();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  /** The phone menu was opened with the search icon. */
  const [mobileSearch, setMobileSearch] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const moreRef = useRef<HTMLLIElement>(null);
  const hasProfile = Boolean(useStudent().profile);

  // Close menus on navigation.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMoreOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMoreOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const itemClass = (active: boolean) =>
    `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[15px] leading-tight transition-colors ${active ? "border-white bg-white font-semibold text-foreground" : "border-white/30 text-white hover:border-white hover:bg-white/10"}`;
  // With accounts switched on: sign in / dashboard (parents get their view).
  // Without them the app runs locally, so the pill starts the local onboarding.
  const auth = useAuth();
  const accountHref = auth.user
    ? auth.profile?.role === "parent"
      ? "/parent"
      : "/dashboard"
    : auth.configured
      ? "/login"
      : hasProfile
        ? "/dashboard"
        : "/signup";
  const accountLabel = auth.user
    ? auth.profile?.role === "parent"
      ? t("Parent view")
      : t("Dashboard")
    : auth.configured
      ? t("Sign in")
      : hasProfile
        ? t("Dashboard")
        : t("Get started");

  return (
    <header className="sticky top-0 z-40 bg-white print:hidden">
      <div className="flex h-[72px] items-stretch overflow-x-clip">
        <div className="flex flex-1 items-center pl-[max(16px,calc((100vw-1180px)/2))] pr-1 sm:pr-3">
          <Logo />
        </div>
        {/* The blue bar starts with a curve, as if the white page folds over it. */}
        <div className="intro-bar flex">
        <svg aria-hidden viewBox="0 0 72 72" preserveAspectRatio="none" className="h-full w-[40px] shrink-0 text-primary sm:w-[52px] min-[1161px]:w-[72px]">
          <path d="M0 0c22 0 28 14 34 36s14 36 38 36V0z" fill="currentColor" />
        </svg>
        <div className="-ml-px flex items-center gap-2 bg-primary pr-[max(12px,calc((100vw-1180px)/2))]">
        <nav aria-label={t("Main")} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {[{ label: "Home", href: "/" }, ...mainNav].map((link) => {
              const active = link.href === "/" ? pathname === "/" || pathname === "" : isActive(link.href);
              return (
                // The logo leads home too, so "Home" gives way on narrow laptops.
                <li key={link.href} className={link.href === "/" ? "max-[1160px]:hidden" : undefined}>
                  <Link href={link.href} aria-current={active ? "page" : undefined} className={itemClass(active)}>
                    {t(link.label)}
                  </Link>
                </li>
              );
            })}
            <li ref={moreRef} className="relative">
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((v) => !v)}
                className={`${itemClass(moreNav.some((l) => isActive(l.href)))} inline-flex items-center gap-1`}
              >
                {t("More")}
                <svg aria-hidden viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${moreOpen ? "rotate-180" : ""}`}>
                  <path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {moreOpen && (
                <div className="menu-in absolute right-0 top-full mt-3 grid w-[640px] grid-cols-4 gap-x-2 rounded-[18px] border border-line bg-white p-5 shadow-soft">
                  {moreNavGroups.map((group) => (
                    <div key={group.title}>
                      <p className="px-2 pb-2 text-sm font-semibold text-plum">{t(group.title)}</p>
                      <ul>
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              onClick={() => setMoreOpen(false)}
                              aria-current={isActive(link.href) ? "page" : undefined}
                              className="block rounded-[6px] px-2 py-1.5 text-[15px] hover:bg-sand hover:text-primary aria-[current=page]:text-primary"
                            >
                              {t(link.label)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-1.5 text-white lg:ml-2">
          <HeaderSearch expanding className="hidden lg:block" />
          <button
            type="button"
            className="hidden h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 min-[360px]:max-lg:inline-flex"
            aria-label={t("Search programmes")}
            onClick={() => {
              setMobileSearch(true);
              setMobileOpen(true);
            }}
          >
            <SearchIcon />
          </button>
          <LanguageSwitch />
          <Link href={accountHref} className="hidden h-9 items-center gap-2 whitespace-nowrap rounded-full bg-cyan px-4 text-[15px] font-semibold text-foreground hover:bg-white sm:inline-flex">
            <Icon name="user" className="h-4 w-4 text-primary" /> {accountLabel}
          </Link>
          <button
            type="button"
            className="rounded-full p-2 hover:bg-white/15 lg:hidden"
            aria-label={mobileOpen ? t("Close menu") : t("Open menu")}
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileSearch(false);
              setMobileOpen((v) => !v);
            }}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
              <path d={mobileOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        </div>
        </div>
      </div>

      {mobileOpen && (
        <nav aria-label={t("Mobile")} className="menu-in max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-line bg-white px-4 pb-8 pt-3 lg:hidden">
          <HeaderSearch key={String(mobileSearch)} autoFocus={mobileSearch} onSearch={() => setMobileOpen(false)} className="my-2" />
          <ul>
            {mainNav.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={() => setMobileOpen(false)} className="block border-b border-line py-3.5 text-lg font-semibold">
                  {t(link.label)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6">
            {moreNavGroups.map((group) => (
              <div key={group.title}>
                <p className="text-sm font-semibold text-plum">{t(group.title)}</p>
                <ul className="mt-1">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} onClick={() => setMobileOpen(false)} className="block py-2 text-[15px]">
                        {t(link.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-3">
            <Link href="/wizard" onClick={() => setMobileOpen(false)} className="rounded-full bg-accent py-3 text-center font-semibold text-white">{t("Find my match")}</Link>
            <Link href={accountHref} onClick={() => setMobileOpen(false)} className="rounded-full border border-control py-3 text-center font-semibold">{accountLabel}</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
