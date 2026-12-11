import type { Dictionary } from "@/lib/i18n";

export type NavKey = keyof Pick<Dictionary["nav"], "download" | "bulk" | "history" | "settings">;

export const NAV_ITEMS: { key: NavKey; href: string }[] = [
  { key: "download", href: "/" },
  { key: "bulk", href: "/massal" },
  { key: "history", href: "/riwayat" },
  { key: "settings", href: "/pengaturan" },
];

/** usePathname mengembalikan path publik (tanpa awalan bahasa). */
export function isActive(pathname: string, href: string): boolean {
  const clean = pathname.replace(/^\/(id|en)(?=\/|$)/, "") || "/";
  return href === "/" ? clean === "/" : clean.startsWith(href);
}
