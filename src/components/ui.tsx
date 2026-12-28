import Link from "@/components/link";
import type { ReactNode } from "react";
import { Photo } from "@/components/photo";
import { Words } from "@/components/words";
import { motion } from "@/lib/motion";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-[1220px] px-5 ${className}`}>{children}</div>;
}

export function ArrowIcon({ className = "h-[25px] w-[25px]" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`fill-current ${className}`}>
      <path d="M13.2 5.3l6.7 6.7-6.7 6.7-1.4-1.4 4.3-4.3H4v-2h12.1l-4.3-4.3z" />
    </svg>
  );
}

export function DiagonalArrow({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12l8-8M5.5 4H12v6.5" />
    </svg>
  );
}

/** Diagonal arrow that flies out and comes back when its button or card (class "group") is pointed at. */
export function ArrowSwap({ className = "h-4 w-4", deep = false }: { className?: string; deep?: boolean }) {
  return (
    <span aria-hidden className={`arrow-swap ${deep ? "deep" : ""} ${className}`}>
      <DiagonalArrow className="h-full w-full" />
      <DiagonalArrow className="h-full w-full" />
    </span>
  );
}

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: keyof typeof buttonStyles;
  arrow?: boolean;
  /** Entrance animation props from motion(). */
  motionProps?: ReturnType<typeof motion>;
};

// Arrow buttons are the main action on a page.
const buttonStyles = {
  pill: "min-h-[50px] bg-primary px-7 text-white hover:bg-primary-hover",
  solid: "min-h-[46px] bg-primary px-6 text-white hover:bg-primary-hover",
  outline: "min-h-[46px] border border-control bg-background px-6 text-foreground hover:border-primary hover:text-primary",
  light: "min-h-[46px] bg-white px-6 text-primary hover:bg-white/90",
  outlineLight: "min-h-[46px] border border-white/60 px-6 text-white hover:bg-white hover:text-primary",
};

export function Button({ href, children, variant = "pill", arrow = variant === "pill", motionProps }: ButtonProps) {
  return (
    <Link
      href={href}
      {...motionProps}
      className={`group inline-flex items-center justify-center gap-2 rounded-full py-2 text-center font-semibold transition-colors duration-200 ${buttonStyles[variant]}`}
    >
      {children}
      {arrow && <ArrowSwap />}
    </Link>
  );
}

/** Closing panel over a photo; it sits half on the page and half on the blue footer below it. */
export function CtaBand({ title, lead, actions, photo = "caps" }: { title: string; photo?: string; lead?: string; actions: { label: string; href: string }[]; tone?: "cta" | "plum" }) {
  return (
    <section className="!bg-transparent bg-[linear-gradient(to_bottom,white_45%,var(--primary-deep)_45%)] pt-10 md:pt-16">
      <Container>
        <div {...motion("fold")} className="relative isolate overflow-clip rounded-[28px] bg-primary px-6 pb-10 pt-56 text-white shadow-soft md:px-14 md:py-20">
          <Photo id={photo} sizes="(min-width: 1220px) 1180px, 100vw" className="parallax !absolute inset-x-0 top-0 -z-10 h-64 md:h-full [&_img]:object-[50%_62%]" />
          {/* Dark enough under the words on every screen; clear over the graduates. */}
          <span aria-hidden className="absolute inset-x-0 top-0 -z-10 h-64 bg-[linear-gradient(to_bottom,rgb(29_78_137/0.1)_30%,var(--primary)_100%)] md:h-full md:bg-[linear-gradient(to_right,var(--primary)_0%,rgb(29_78_137/0.94)_38%,rgb(29_78_137/0.45)_64%,rgb(29_78_137/0.05)_100%)]" />
          <div className="max-w-[560px]">
            <Words as="h2" text={title} className="font-serif text-[30px] font-bold leading-[1.15] md:text-[46px]" />
            {lead && <p className="mt-4 max-w-lg text-white/90">{lead}</p>}
            <div className="mt-7 flex flex-wrap gap-3">
              {actions.map((a, i) => <Button key={a.href} href={a.href} variant={i === 0 ? "light" : "outlineLight"} arrow={i === 0}>{a.label}</Button>)}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** Quiet rule between long content blocks. */
export function TickDivider() {
  return <div aria-hidden className="mx-auto h-px max-w-[1100px] bg-line" />;
}

// Client component (translated label); re-exported so callers keep one import.
export { VerificationBadge } from "@/components/verification-badge";

export function SectionHeading({ title, lead, center = false }: { title: string; lead?: string; center?: boolean }) {
  return (
    <div {...motion("fold")} className={center ? "text-center" : ""}>
      <h2 className="font-serif text-[28px] font-semibold leading-[1.2] md:text-[38px]">{title}</h2>
      {lead && <p className={`mt-3 text-base leading-[1.8] text-foreground ${center ? "mx-auto max-w-2xl" : "max-w-2xl"}`}>{lead}</p>}
    </div>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-[18px] bg-sand px-5 py-4 text-sm text-foreground/80">{children}</p>
  );
}
