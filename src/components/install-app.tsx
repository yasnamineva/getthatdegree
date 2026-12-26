"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const REFRESHED = "gtd:plan-saved";

let offered: InstallEvent | null = null;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());

/** Turns on the offline copy of the plan. Rendered once, in the layout. */
export function OfflinePlan() {
  useEffect(() => {
    const onOffer = (e: Event) => {
      e.preventDefault();
      offered = e as InstallEvent;
      changed();
    };
    const onInstalled = () => {
      offered = null;
      changed();
    };
    window.addEventListener("beforeinstallprompt", onOffer);
    window.addEventListener("appinstalled", onInstalled);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then(async () => {
          const today = new Date().toISOString().slice(0, 10);
          if (localStorage.getItem(REFRESHED) === today) return;
          const { active } = await navigator.serviceWorker.ready;
          active?.postMessage("refresh-plan");
          localStorage.setItem(REFRESHED, today);
        })
        // Private windows may refuse; the site works the same without it.
        .catch(() => {});
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onOffer);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  return null;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

type Device = "installed" | "ios" | "other";
function device(): Device {
  if (window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone) return "installed";
  // iPads report themselves as a Mac with a touch screen.
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1) ? "ios" : "other";
}

/** Offers the app where the browser allows it, and explains the steps on iPhone. Nothing once installed. */
export function InstallApp() {
  const t = useT();
  const offer = useSyncExternalStore(subscribe, () => offered, () => null);
  const kind = useSyncExternalStore(subscribe, device, () => null);
  const [done, setDone] = useState(false);
  if (done || kind === null || kind === "installed" || (kind === "other" && !offer)) return null;
  return (
    <section aria-labelledby="install-app" className="flex flex-col gap-4 rounded-[18px] border border-line bg-sand p-6 sm:flex-row sm:items-center sm:justify-between print:hidden">
      <div>
        <h2 id="install-app" className="font-serif text-xl font-bold">{t("Keep your plan on your phone")}</h2>
        <p className="mt-1 max-w-xl leading-[1.6]">
          {kind === "ios" ? t("In Safari, tap Share, then “Add to Home Screen”. Your plan opens from its own icon, also without internet.") : t("Add GetThatDegree to your home screen. Your plan opens from its own icon, also without internet.")}
        </p>
      </div>
      {offer && (
        <button
          type="button"
          onClick={async () => {
            await offer.prompt();
            if ((await offer.userChoice).outcome === "accepted") setDone(true);
          }}
          className="min-h-[46px] shrink-0 rounded-full bg-primary px-6 font-semibold text-white hover:bg-primary-hover"
        >
          {t("Install")}
        </button>
      )}
    </section>
  );
}
