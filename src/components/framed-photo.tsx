import { Photo } from "@/components/photo";
import { motion } from "@/lib/motion";

/** Photograph with a thin frame set off behind it, for blue bands and beside long lists. */
export function FramedPhoto({ photo, className = "h-[300px] md:h-[440px]", dark = false, sizes = "(min-width: 768px) 480px, 100vw" }: { photo: string; className?: string; dark?: boolean; sizes?: string }) {
  return (
    <div className="relative self-start pl-3 pt-3 print:hidden">
      <span aria-hidden {...motion("fold", { delay: 250 })} className={`absolute bottom-3 left-0 right-3 top-0 border ${dark ? "border-white/45" : "border-primary/45"}`} />
      <Photo id={photo} sizes={sizes} {...motion("expand")} className={className} />
    </div>
  );
}
