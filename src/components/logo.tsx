import Link from "@/components/link";
import { siteName } from "@/lib/site";

/** The initials GTD; the bar of the T is a graduation cap. src/app/icon.svg and public/share.png use the same drawing. */
export function LogoMark({ className = "h-9 w-[54px]" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 60 40" className={className} fill="none" stroke="currentColor" strokeWidth="5">
      <path d="M19.4 19.6A10 10 0 1 0 21.5 27.5H12.5M30 12v28M40.5 20H45a8.75 8.75 0 0 1 0 17.5h-4.5z" />
      <path d="M30 1l16 7-16 7-16-7z" fill="currentColor" stroke="none" />
      <path d="M43.5 8.5V15" strokeWidth="2" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex shrink-0 items-center gap-2 text-[17px] font-bold leading-none tracking-[-0.02em] sm:gap-2.5 sm:text-[19px] lg:max-[1160px]:gap-2 lg:max-[1160px]:text-[17px] ${className}`}>
      <LogoMark className="h-[31px] w-[46px] text-primary sm:h-9 sm:w-[54px] lg:max-[1160px]:h-[31px] lg:max-[1160px]:w-[46px]" />
      <span className="max-[349px]:sr-only">{siteName}</span>
    </Link>
  );
}
