import type { ReactNode } from "react";

/** Large outline drawings for the three cards on the home page. */
function Drawing({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden data-motion="draw" viewBox="0 0 96 96" className="h-20 w-20 text-primary" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

/** A map pin over an open book. */
export function SearchDrawing() {
  return (
    <Drawing>
      <path pathLength={1} d="M48 58S32 44 32 29a16 16 0 0 1 32 0c0 15-16 29-16 29z" />
      <path pathLength={1} d="M39 27l9-4 9 4-9 4zM43 29v5c3 2 7 2 10 0v-5" />
      <path pathLength={1} d="M48 84c-8-7-20-8-34-7V52c5-.4 10-.2 14 .6M48 84c8-7 20-8 34-7V52c-5-.4-10-.2-14 .6M48 84V68" />
      <path pathLength={1} d="M20 70c7 0 12 1 17 3M76 70c-7 0-12 1-17 3" />
    </Drawing>
  );
}

/** Two sheets side by side under a graduation cap. */
export function CompareDrawing() {
  return (
    <Drawing>
      <path pathLength={1} d="M24 22l24-10 24 10-24 10zM34 27v10c8 5 20 5 28 0V27M72 22v14" />
      <circle pathLength={1} cx="72" cy="39" r="2.4" />
      <path pathLength={1} d="M14 48h30v36H14zM52 48h30v36H52z" />
      <path pathLength={1} d="M21 57h16M21 65h16M21 73h9M59 57h16M59 65h16M59 73h9" />
    </Drawing>
  );
}

/** A checklist with a pen and a calendar corner. */
export function PlanDrawing() {
  return (
    <Drawing>
      <path pathLength={1} d="M20 18h42a4 4 0 0 1 4 4v18M20 18a4 4 0 0 0-4 4v56a4 4 0 0 0 4 4h22M30 12v12M52 12v12M16 33h50" />
      <path pathLength={1} d="M25 44l4 4 7-8M25 60l4 4 7-8M44 45h10" />
      <path pathLength={1} d="M76 44l8 8-26 26-11 3 3-11zM70 50l8 8" />
    </Drawing>
  );
}
