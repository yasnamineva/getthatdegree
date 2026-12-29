"use client";

import { Fragment, useId } from "react";
import { findTerms, type Term } from "@/lib/glossary";
import { useLocale, useT } from "@/i18n/client";

/** Small "i" that explains one term. Opens on click or Enter; Esc or a click elsewhere closes it. */
export function TermHint({ term, dark = false }: { term: Term; dark?: boolean }) {
  const t = useT();
  const id = `term${useId().replaceAll(/[^\w]/g, "")}`;
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={t("What does this mean: {term}", { term: t(term.label) })}
        className={`term-hint ${dark ? "border-white/70 text-white hover:bg-white hover:text-primary" : "border-primary text-primary hover:bg-primary hover:text-white"}`}
      >
        i
      </button>
      <span popover="auto" id={id} role="note" className="term-note">
        <span className="block font-semibold text-foreground">{t(term.label)}</span>
        <span className="mt-1 block">{t(term.text)}</span>
        {term.source && (
          <a href={term.source} target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold text-primary underline underline-offset-2">
            {t("Official page")} ↗
          </a>
        )}
      </span>
    </>
  );
}

/** Text already in the page's language, with an explanation next to each term it uses for the first time. */
export function WithTerms({ text, dark, skip }: { text: string; dark?: boolean; /** Ids of terms explained higher up. */ skip?: string[] }) {
  const locale = useLocale();
  const found = findTerms(text, locale, 3, skip);
  const last = found.at(-1);
  return (
    <>
      {found.map(({ term, index, length }, i) => {
        const previous = found[i - 1];
        const from = previous ? previous.index + previous.length : 0;
        const lastWord = index + text.slice(index, index + length).lastIndexOf(" ") + 1;
        return (
          <Fragment key={term.id}>
            {text.slice(from, lastWord)}
            {/* The button stays on the line of the word it explains. */}
            <span className="whitespace-nowrap">
              {text.slice(lastWord, index + length)}
              <TermHint term={term} dark={dark} />
            </span>
          </Fragment>
        );
      })}
      {text.slice(last ? last.index + last.length : 0)}
    </>
  );
}
