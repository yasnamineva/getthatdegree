"use client";

import { Icon } from "@/components/icons";
import Link from "@/components/link";
import { getPackage, packages, upgradePrice } from "@/lib/packages";
import { useT } from "@/i18n/client";
import { studentActions, useStudent } from "@/lib/student-store";

const buttonClass = "block w-full rounded-full bg-primary px-4 py-3 text-center text-base font-semibold text-white hover:bg-primary-hover";

export function PackageCards() {
  const t = useT();
  const state = useStudent();
  const current = getPackage(state.packageId);
  const isNew = !state.profile && !state.packageId;

  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {packages.map((pkg) => {
        const { id } = pkg;
        const upgrade = current.price > 0 && pkg.price > current.price;
        const price = upgrade ? upgradePrice(current, pkg) : pkg.price;

        let action;
        if (isNew) {
          action = (
            <Link href="/signup" className={buttonClass}>
              {id === "free" ? t("Create free profile") : t("Start with a free profile")}
            </Link>
          );
        } else if (id === current.id) {
          action = <span className="block rounded-full border border-primary py-3 text-center text-sm font-semibold text-primary">{t("Current package")}</span>;
        } else if (id === "free" || pkg.price < current.price) {
          action = <span className="block py-3 text-center text-sm text-muted">{t("Included in your package")}</span>;
        } else {
          action = (
            <button type="button" onClick={() => studentActions.choosePackage(id)} className={buttonClass}>
              {upgrade ? t("Upgrade for €{price}", { price }) : t("Choose {name}", { name: t(pkg.name) })}
            </button>
          );
        }

        return (
          <li key={id} className={`flex flex-col rounded-[18px] border border-line p-7 ${id === "free" ? "bg-sand" : "bg-background"}`}>
            <h2 className="font-serif text-2xl font-bold">{t(pkg.name)}</h2>
            <p className="mt-1 text-muted">{t(pkg.tagline)}</p>
            <p className="mt-6 font-serif text-4xl font-bold">
              €{price}
              {pkg.price > 0 && <span className="ml-2 align-middle text-sm font-normal text-muted">{upgrade ? t("upgrade") : t("one-time")}</span>}
            </p>
            <ul className="mt-6 flex-1 space-y-3 leading-[1.5]">
              {pkg.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  {t(f)}
                </li>
              ))}
            </ul>
            <div className="mt-8">{action}</div>
          </li>
        );
      })}
    </ul>
  );
}
