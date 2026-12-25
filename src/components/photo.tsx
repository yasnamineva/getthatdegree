import Image from "next/image";

/**
 * A photograph from public/photos. Every university, country and guide has one;
 * tests/photos.test.ts fails when one is missing or has no licence on record.
 * Leave alt empty when the text next to the photo already names what it shows.
 */
export function Photo({ id, alt = "", sizes = "(min-width: 768px) 400px, 100vw", eager = false, className = "" }: {
  id: string;
  alt?: string;
  sizes?: string;
  /** For the large photo at the top of a page, so it loads first. */
  eager?: boolean;
  className?: string;
}) {
  return (
    <span className={`relative block overflow-hidden bg-page ${className}`}>
      <Image src={`/photos/${id}.webp`} alt={alt} fill sizes={sizes} preload={eager} className="object-cover" />
    </span>
  );
}
