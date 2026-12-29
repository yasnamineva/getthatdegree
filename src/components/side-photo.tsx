import { Photo } from "@/components/photo";
import { motion } from "@/lib/motion";

/** Large photograph beside text or a list, with the same corners as the photo at the top of the page. */
export function SidePhoto({ photo, className = "h-[300px] md:h-[440px]", sizes = "(min-width: 768px) 520px, 100vw" }: { photo: string; className?: string; sizes?: string }) {
  return <Photo id={photo} sizes={sizes} {...motion("expand")} className={`self-start rounded-[26px] print:hidden ${className}`} />;
}
