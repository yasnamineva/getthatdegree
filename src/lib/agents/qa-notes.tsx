"use client";

// Visible caution under an AI answer when the automatic check found something.

import { Icon } from "@/components/icons";
import { useT } from "@/i18n/client";
import { qaMessages, type QaNote } from "./qa";

export function QaNotes({ notes }: { notes: QaNote[] }) {
  const t = useT();
  if (notes.length === 0) return null;
  return (
    <div role="note" className="mt-2 rounded-[18px] border border-plum/40 bg-plum/[0.06] px-3.5 py-2.5 text-sm leading-[1.5]">
      <p className="flex items-center gap-1.5 font-semibold text-plum">
        <Icon name="alert" className="h-4 w-4 shrink-0" /> {t("Check this")}
      </p>
      <ul className="mt-1 space-y-1">
        {notes.map((n) => (
          <li key={n.kind} className="break-words">
            {t(qaMessages[n.kind], { values: n.values.join(", ") })}
          </li>
        ))}
      </ul>
    </div>
  );
}
