import Link from "@/components/link";
import { siteName } from "@/lib/site";

/** The G under a graduation cap. src/app/icon.svg and public/share.png use the same drawing. */
export function LogoMark({ className = "h-10 w-[45px]" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="7 2 48 41.5" className={className} fill="currentColor">
      <path d="M29.5 3.1Q31.1 2.35 32.7 3.1L54.5 14.2 44.1 19.8 35.2 15.1Q31.1 13.2 27 15.1L18.1 19.8 7.7 14.2Z" />
      <path d="M26.4 17.2 18.2 21Q15.3 22.4 15.2 25.6C14.9 35.6 21.6 42.8 30.4 42.8C33.4 42.8 35.6 42.3 38 40.85L47 35.45V21.6H33.2Q31.4 21.6 31.4 23.4V28.2H42.2L35.2 32.4C33.4 33.5 32 34.1 30.2 34.1C26.2 34.1 23.6 30 23.6 24.8C23.6 21.4 24.4 18.8 26.4 17.2Z" />
      <path d="M10.3 14.6h2.2v9.6q1 .3 1.3 1.4v7q-2.4 1.2-4.8 0v-7q.3-1.1 1.3-1.4z" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex shrink-0 items-center gap-2 text-[17px] font-bold leading-none tracking-[-0.02em] sm:gap-2.5 sm:text-[19px] lg:max-[1160px]:gap-2 lg:max-[1160px]:text-[17px] ${className}`}>
      <LogoMark className="h-[34px] w-[39px] text-primary sm:h-10 sm:w-[46px] lg:max-[1160px]:h-[34px] lg:max-[1160px]:w-[39px]" />
      <span className="max-[349px]:sr-only">{siteName}</span>
    </Link>
  );
}
