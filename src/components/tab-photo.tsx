import type { ReactNode } from "react";
import { Photo } from "@/components/photo";
import { motion } from "@/lib/motion";

/** A photograph with a white name tab on its lower left corner. Put it in a link with the class "group". */
export function TabPhoto({ photo, title, note, sizes, className = "", delay = 0, still = false, large = false }: {
  photo: string;
  title: string;
  note?: ReactNode;
  sizes: string;
  className?: string;
  delay?: number;
  /** No entrance, for photographs in a moving strip. */
  still?: boolean;
  large?: boolean;
}) {
  return (
    <span className="relative block pb-5">
      <Photo id={photo} sizes={sizes} {...(still ? {} : motion("expand", { delay }))} className={`zoom rounded-[4px] ${className}`} />
      <span {...(still ? {} : motion("fold", { delay: delay + 350 }))} className="absolute bottom-0 left-0 block max-w-[88%] pr-0">
        <span className={`block border-t-[3px] border-primary bg-white pr-6 transition-[padding] duration-500 ease-[var(--ease)] group-hover:pr-10 ${large ? "pt-4 max-sm:pt-2.5" : "pt-2.5"}`}>
          <span className={`serif block font-semibold leading-tight text-foreground transition-colors group-hover:text-primary ${large ? "pl-5 text-[19px] max-sm:pl-3 sm:text-[25px]" : "line-clamp-2 pl-4 text-[17px]"}`}>{title}</span>
          {note && <span className={`mt-1 block text-[14px] text-muted ${large ? "pl-5 max-sm:pl-3" : "pl-4"}`}>{note}</span>}
        </span>
      </span>
    </span>
  );
}
