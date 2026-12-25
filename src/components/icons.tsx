// Line icons drawn on a 24px grid in the same weight as the homepage path icons.

const paths = {
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6",
  book: "M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z",
  compass: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.5 5.5-2 5-5 2 2-5z",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  plane: "M2 13l20-8-6 16-4-6zM12 15l4-4",
  language: "M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c-1 5-4 8-7 9M13 20l4-9 4 9M14.5 17h5",
  wallet: "M3 7h15a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H3zM3 7l12-3v3M16 13.5h2",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  award: "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14 7 21l5-3 5 3-1.5-7",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z",
  city: "M3 21h18M5 21V9l5-3v15M10 21V4l9 4v13M13 10h3M13 14h3M7 12h1M7 16h1",
  briefcase: "M3 8h18v12H3zM8 8V5h8v3M3 13h18",
  flask: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7 15h10",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6",
  school: "M3 21h18M5 21V10l7-5 7 5v11M10 21v-5h4v5M12 10.5a1 1 0 1 0 0 .1",
  pencil: "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3",
  medal: "M8 3h8l-2 6h-4zM12 10a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  calendar: "M7 3v3M17 3v3M4 7h16v13H4zM4 11h16",
  alert: "M12 4l9 16H3zM12 10v4M12 17v.5",
  bookmark: "M6 3h12v18l-6-4-6 4z",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className = "h-6 w-6" }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={paths[name]} />
    </svg>
  );
}

/** Icon in a soft circle, used to anchor cards and section headings. */
export function IconBadge({ name, tone = "primary" }: { name: IconName; tone?: "primary" | "magenta" | "white" }) {
  const tones = {
    primary: "bg-primary/[0.08] text-primary",
    magenta: "bg-magenta/10 text-magenta",
    white: "bg-white/15 text-white",
  };
  return (
    <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${tones[tone]}`}>
      <Icon name={name} />
    </span>
  );
}
