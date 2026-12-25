import type { ReactNode } from "react";
import { Icon, IconBadge, type IconName } from "@/components/icons";
import { ArrowIcon } from "@/components/ui";

export const inputClass =
  "h-12 w-full rounded-[12px] border border-control bg-background px-4 transition-colors placeholder:text-muted/70 hover:border-control focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
export const selectClass = `select ${inputClass}`;
export const labelClass = "mb-2 block text-sm font-semibold";

export function ChoiceCard({
  selected,
  onClick,
  title,
  text,
  icon,
  aside,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  text?: string;
  icon?: IconName;
  aside?: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`group relative flex w-full items-start gap-4 rounded-[12px] border p-5 text-left transition-all duration-200 ease-in-out ${
        selected
          ? "border-primary bg-primary/[0.05] shadow-[0_0_0_1px_var(--primary)]"
          : "border-control bg-background hover:border-control hover:shadow-[0_6px_18px_-8px_rgba(43,45,74,0.35)]"
      }`}
    >
      {icon && <IconBadge name={icon} tone={selected ? "primary" : "primary"} />}
      <span className="flex-1 pr-6">
        <span className="block font-serif text-lg font-bold leading-snug">{title}</span>
        {text && <span className="mt-1 block text-sm leading-[1.55] text-muted">{text}</span>}
        {aside}
      </span>
      <span
        aria-hidden
        className={`absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
          selected ? "border-primary bg-primary text-white" : "border-control text-transparent group-hover:border-control"
        }`}
      >
        <Icon name="check" className="h-4 w-4" />
      </span>
    </button>
  );
}

export function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-all duration-200 ${
        selected
          ? "border-primary bg-primary text-white shadow-[0_2px_8px_-2px_rgba(96,51,146,0.6)]"
          : "border-control bg-background hover:border-primary hover:text-primary"
      }`}
    >
      {selected && <Icon name="check" className="h-3.5 w-3.5" />}
      {children}
    </button>
  );
}

/** Solid primary action with the site's growing arrow. */
export function PrimaryButton({ children, type = "submit", onClick }: { children: ReactNode; type?: "submit" | "button"; onClick?: () => void }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary pl-6 pr-4 font-semibold text-white transition-all duration-200 hover:bg-primary-hover hover:tracking-[0.02em]"
    >
      {children}
      <ArrowIcon className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
    </button>
  );
}

export function toggle<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}
