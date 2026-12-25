"use client";

import Link from "@/components/link";
import { Icon, type IconName } from "@/components/icons";
import { ArrowIcon } from "@/components/ui";
import { useT } from "@/i18n/client";
import { nextAction, overallStrength, strength, type Axis, type StrengthAxis } from "@/lib/readiness";
import type { StudentState } from "@/lib/student-store";
import { taskTitle } from "@/lib/tasks";

const axisMeta: Record<Axis, { label: string; icon: IconName }> = {
  academics: { label: "Grades", icon: "chart" },
  language: { label: "Language", icon: "language" },
  tests: { label: "Tests", icon: "pencil" },
  activities: { label: "Activities", icon: "medal" },
  letters: { label: "Letters", icon: "book" },
  documents: { label: "Documents", icon: "bookmark" },
};

/** Application-strength radar plus the single most useful next step (after Crimson's Mission Control). */
export function StrengthPanel({ state, today }: { state: StudentState; today: string }) {
  const t = useT();
  const axes = strength(state);
  const action = nextAction(state, today);
  const overall = overallStrength(axes);

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]" aria-labelledby="strength-title">
      <div className="min-w-0 rounded-[18px] border border-line bg-background p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="strength-title" className="font-serif text-2xl font-bold">
            {t("How much is prepared")}
          </h2>
          <span className="font-serif text-2xl font-bold text-primary">{overall}%</span>
        </div>
        <p className="mt-1 text-sm text-muted">{t("Shows how much is prepared. It isn't a chance of admission.")}</p>
        <div className="mt-4 grid items-center gap-6 sm:grid-cols-[210px_minmax(0,1fr)]">
          <Radar axes={axes} />
          <ul className="min-w-0 space-y-2.5 text-sm">
            {axes.map((a) => (
              <li key={a.axis}>
                <Link href={a.href} className="group flex items-start gap-3">
                  <Icon name={axisMeta[a.axis].icon} className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="w-24 shrink-0 font-semibold group-hover:text-primary">{t(axisMeta[a.axis].label)}</span>
                  <span className="min-w-0 flex-1 leading-snug text-muted">{t(a.detail.key, a.detail.vars)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Link
        href={action.href}
        className={`group flex flex-col justify-between rounded-[18px] p-6 text-white shadow-soft transition-transform duration-200 ${
          action.urgent ? "bg-magenta" : "navy-band"
        }`}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white">{t("Do this next")}</p>
          <p className="mt-3 font-serif text-[26px] font-bold leading-tight">{t(action.key, action.vars)}</p>
          <p className="mt-3 leading-[1.55] text-white">
            {action.detailVars ? taskTitle({ title: action.detail, titleVars: action.detailVars }, t) : t(action.detail)}
          </p>
        </div>
        <span className="mt-6 inline-flex items-center gap-1 self-start rounded-full bg-white px-4 py-2 font-semibold text-primary transition-all group-hover:tracking-[0.02em]">
          {t("Go")} <ArrowIcon className="h-5 w-5" />
        </span>
      </Link>
    </section>
  );
}

/** Six-axis radar drawn in SVG; the filled shape grows towards the edge as each area gets stronger. */
function Radar({ axes }: { axes: StrengthAxis[] }) {
  const t = useT();
  const size = 200;
  const c = size / 2;
  const r = 72;
  const point = (i: number, v: number) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / axes.length;
    return [c + Math.cos(angle) * r * v, c + Math.sin(angle) * r * v];
  };
  const ring = (v: number) => axes.map((_, i) => point(i, v).join(",")).join(" ");
  const shape = axes.map((a, i) => point(i, Math.max(0.06, a.score)).join(",")).join(" ");

  return (
    <svg viewBox={`-34 -6 ${size + 68} ${size + 12}`} className="mx-auto w-full max-w-[240px] overflow-visible" role="img" aria-label={axes.map((a) => `${t(axisMeta[a.axis].label)}: ${a.known ? `${Math.round(a.score * 100)}%` : t("not known yet")}`).join(", ")}>
      {[0.33, 0.66, 1].map((v) => (
        <polygon key={v} points={ring(v)} fill="none" stroke="currentColor" className="text-black/10" />
      ))}
      {axes.map((_, i) => {
        const [x, y] = point(i, 1);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="currentColor" className="text-black/10" />;
      })}
      <polygon points={shape} className="fill-primary/25 stroke-primary transition-all duration-700" strokeWidth={2} strokeLinejoin="round" />
      {axes.map((a, i) => {
        const [x, y] = point(i, 1.22);
        return (
          <text key={a.axis} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="fill-muted text-[10px] font-semibold">
            {t(axisMeta[a.axis].label)}
          </text>
        );
      })}
    </svg>
  );
}
