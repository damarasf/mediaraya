import type { MetadataRoute } from "next";
import { BRAND_ACCENT } from "@/lib/brand/icon-svg";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Mediaraya",
    short_name: "Mediaraya",
    description: "Satu pintu, semua media. Unduh video dan audio tanpa login, tanpa iklan, tanpa pelacak.",
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FAF9F6",
    theme_color: BRAND_ACCENT,
    categories: ["utilities", "productivity"],
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    share_target: {
      action: "/bagikan",
      method: "POST",
      enctype: "application/x-www-form-urlencoded",
      params: { title: "title", text: "text", url: "url" },
    },
    shortcuts: [
      { name: "Unduh massal", short_name: "Massal", url: "/massal" },
      { name: "Riwayat", url: "/riwayat" },
    ],
  };
}
