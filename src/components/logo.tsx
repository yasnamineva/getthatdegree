import Link from "@/components/link";
import { siteName } from "@/lib/site";

/** The initials GTD; the bar of the T is a graduation cap. src/app/icon.svg and public/share.png use the same drawing. */
export function LogoMark({ className = "h-9 w-[54px]" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 60 40" className={className} fill="none" stroke="currentColor" strokeWidth="5">
      <path d="M20 21.3A9.5 9.5 0 1 0 22.45 28.5H14" />
      <path d="M36.5 15.5h3.6v2.6h5v-2.6h1.4a12 12 0 0 1 0 24h-10zM41.5 20.5v14h5a7 7 0 0 0 0-14z" fillRule="evenodd" fill="currentColor" stroke="none" />
      <path d="M28 14.4l2.5.9 2.5-.9v25.1h-5zM30.5 2.6l16 5.6-16 5.6-16-5.6z" fill="currentColor" stroke="none" />
      <path d="M42.6 8.8V17" strokeWidth="2.8" />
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
