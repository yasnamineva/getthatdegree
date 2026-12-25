"use client";

import { usePathname } from "next/navigation";
import Link from "@/components/link";
import { useT } from "@/i18n/client";
import { stripLocale } from "@/i18n/config";

const tabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/records", label: "Records" },
  { href: "/admin/tickets", label: "Tickets" },
  { href: "/admin/audit", label: "Audit trail", adminOnly: true },
];

export function AdminNav({ admin }: { admin: boolean }) {
  const t = useT();
  const path = stripLocale(usePathname());
  return (
    <nav aria-label={t("Data review")} className="flex flex-wrap gap-2">
      {tabs
        .filter((tab) => admin || !tab.adminOnly)
        .map((tab) => {
          const current = tab.href === "/admin" ? path === "/admin" : path.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={current ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                current ? "border-primary bg-primary text-white" : "border-control bg-background hover:border-primary hover:text-primary"
              }`}
            >
              {t(tab.label)}
            </Link>
          );
        })}
    </nav>
  );
}
