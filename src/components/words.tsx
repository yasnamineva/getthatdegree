import { Fragment, type CSSProperties } from "react";

/** The words of a title, each able to slide up from behind its line. `from` continues the order of an earlier part. */
export function WordSpans({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="word"><span style={{ "--i": from + i } as CSSProperties}>{word}</span></span>
    </Fragment>
  ));
}

/** A title whose words appear one after another when it scrolls into view. */
export function Words({ as: Tag = "h2", text, className }: { as?: "h2" | "h3"; text: string; className?: string }) {
  return <Tag data-motion="words" className={className}><WordSpans text={text} /></Tag>;
}
