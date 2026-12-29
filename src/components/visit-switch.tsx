"use client";

import { useState, useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";
import { browserSaysNo, countingIsOff, setCountingOff } from "@/lib/visits";

const changed = new Set<() => void>();
const subscribe = (f: () => void) => (changed.add(f), () => void changed.delete(f));

/** Lets a visitor stop being counted in this browser. */
export function VisitSwitch() {
  const t = useT();
  const off = useSyncExternalStore(subscribe, countingIsOff, () => false);
  const refused = useSyncExternalStore(subscribe, browserSaysNo, () => false);
  const [failed, setFailed] = useState(false);
  const press = () => {
    setFailed(!setCountingOff(!off));
    changed.forEach((f) => f());
  };
  if (refused) return <p className="mt-3 font-semibold">{t("Your browser asks sites not to track you, so we don't count your visits.")}</p>;
  return (
    <div className="mt-4">
      <button type="button" onClick={press} className="rounded-full border border-control px-5 py-2.5 font-semibold transition-colors hover:bg-page">
        {off ? t("Count my visits again") : t("Don't count my visits")}
      </button>
      <p role="status" className="mt-2 text-sm">{failed ? t("Your browser doesn't allow this to be saved. Turn on its \"Do Not Track\" setting instead.") : off ? t("Your visits aren't counted in this browser.") : ""}</p>
    </div>
  );
}
