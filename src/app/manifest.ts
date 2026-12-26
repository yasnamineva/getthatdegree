import type { MetadataRoute } from "next";
import { siteName } from "@/lib/site";

/** Lets phones install the site as an app. It opens on the saved plan, which also works offline (public/sw.js). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: siteName,
    short_name: siteName,
    description: "Програми, срокове и документи за кандидатстване в университет.",
    lang: "bg",
    start_url: "/bg/plan",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1d4e89",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
