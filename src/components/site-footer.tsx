import { CurrentYear } from "@/components/current-year";
import Link from "@/components/link";
import { LogoMark } from "@/components/logo";
import { getT } from "@/i18n/server";
import { operator } from "@/lib/operator";
import { footerNav, mainNav, moreNavGroups, siteName, type NavLink } from "@/lib/site";

export async function SiteFooter() {
  const t = await getT();
  const groups: { title: string; links: NavLink[] }[] = [{ title: "Find", links: mainNav }, ...moreNavGroups];
  return (
    <footer className="bg-primary-deep text-white print:hidden">
      <div className="mx-auto max-w-[1220px] px-5 pb-8 pt-16">
        <div className="grid gap-12 lg:grid-cols-[230px_minmax(0,1fr)]">
          <div>
            <p className="flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.02em]"><LogoMark /> {siteName}</p>
            <p className="mt-4 max-w-[330px] text-[15px] leading-[1.6] text-white/85">{t("Find a university at home or abroad, with the official source next to fees and deadlines.")}</p>
            <p className="mt-4 text-[15px]"><a href={`mailto:${operator.email}`} className="font-semibold underline underline-offset-4 hover:no-underline">{operator.email}</a></p>
          </div>
          <nav aria-label={t("Footer")} className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:grid-cols-5 md:gap-6">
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
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[26px] border border-white/30 px-6 py-4 text-[14px] text-white/90">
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
