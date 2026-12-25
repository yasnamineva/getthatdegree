import type { ReactNode } from "react";

/** Small pill with a dot, above section titles. */
export function Badge({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "solid" | "dark" }) {
  const tones = {
    light: "border-primary/45 bg-white text-muted",
    solid: "border-white bg-white text-muted",
    dark: "border-white/45 bg-white/20 text-white",
  };
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[14px] leading-tight ${tones[tone]}`}>
      {tone !== "dark" && <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />}
      {children}
    </span>
  );
}
