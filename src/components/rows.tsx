import type { ReactNode } from "react";

/** Titles with a line of text each, divided by fine rules. `note` is a short fact in front, such as a time. */
export function Rows({ items, dark = false, ordered = false }: { items: { title: string; text: ReactNode; note?: string }[]; dark?: boolean; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List className={`border-t ${dark ? "border-white/25" : "border-line"}`}>
      {items.map((x) => (
        <li key={x.title} className={`border-b py-5 ${dark ? "border-white/25" : "border-line"}`}>
          {x.note && <p className={`mb-1 text-[15px] ${dark ? "text-cyan" : "text-primary"}`}>{x.note}</p>}
          <h3 className="text-[19px] font-semibold leading-snug">{x.title}</h3>
          <p className={`mt-1.5 leading-[1.6] ${dark ? "text-white/80" : "text-muted"}`}>{x.text}</p>
        </li>
      ))}
    </List>
  );
}
