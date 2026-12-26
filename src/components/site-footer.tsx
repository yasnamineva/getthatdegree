import { CurrentYear } from "@/components/current-year";
import Link from "@/components/link";
import { LogoMark } from "@/components/logo";
import { ArrowIcon } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { operator } from "@/lib/operator";
import { footerNav, mainNav, moreNavGroups, siteName, type NavLink } from "@/lib/site";

export async function SiteFooter() {
  const t = await getT();
  const locale = await getLocale();
  const groups: { title: string; links: NavLink[] }[] = [{ title: "Find", links: mainNav }, ...moreNavGroups];
  return (
    <footer className="bg-primary-deep text-white print:hidden">
      <div className="mx-auto max-w-[1220px] px-5 pb-8 pt-16">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,430px)] md:items-start">
          <div>
            <p className="flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.02em]"><LogoMark /> {siteName}</p>
            <p className="mt-4 max-w-[330px] text-[15px] leading-[1.6] text-white/85">{t("Find a university at home or abroad, with the official source next to fees and deadlines.")}</p>
            <p className="mt-4 text-[15px]"><a href={`mailto:${operator.email}`} className="font-semibold underline underline-offset-4 hover:no-underline">{operator.email}</a></p>
          </div>
          <div>
            <p className="text-[18px] font-semibold">{t("Search programmes")}</p>
            {/* A plain GET form, so it works before the scripts load. */}
            <form action={`/${locale}/universities`} role="search" className="mt-4 flex rounded-full bg-white p-1">
              <input type="search" name="q" maxLength={100} aria-label={t("Search")} placeholder={t("Programme, university, city")} className="min-w-0 flex-1 rounded-full bg-transparent px-5 text-[15px] text-foreground placeholder:text-muted" />
              <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-[15px] font-semibold text-white hover:bg-primary-hover">{t("Search")} <ArrowIcon className="h-4 w-4" /></button>
            </form>
          </div>
        </div>
        <nav aria-label={t("Footer")} className="mt-12 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {groups.map((g) => (
            <div key={g.title}>
              <p className="text-[17px] font-semibold">{t(g.title)}</p>
              <ul className="mt-4 space-y-2.5 text-[15px] text-white/85">
                {g.links.map((l) => (
                  <li key={l.href}><Link href={l.href} className="hover:text-white hover:underline">{t(l.label)}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[28px] border border-white/30 px-6 py-4 text-[14px] text-white/90">
          <p>© <CurrentYear /> {siteName}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {footerNav.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-white hover:underline">{t(l.label)}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
