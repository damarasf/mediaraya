"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClockCounterClockwise, DownloadSimple, GearSix, Stack } from "@phosphor-icons/react";
import { useI18n } from "@/lib/client/i18n";
import { NAV_ITEMS, isActive, type NavKey } from "./nav-items";

const ICONS: Record<NavKey, typeof DownloadSimple> = {
  download: DownloadSimple,
  bulk: Stack,
  history: ClockCounterClockwise,
  settings: GearSix,
};

export function MobileTabBar() {
  const { t } = useI18n();
  const pathname = usePathname();

  return (
    <nav
      aria-label={t.nav.main}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = ICONS[item.key];
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[0.8rem] font-medium transition-colors duration-[var(--dur-fast)] ${
                  active ? "text-accent-text" : "text-muted hover:text-ink"
                }`}
              >
                <Icon size={24} weight={active ? "fill" : "regular"} aria-hidden="true" />
                {t.nav[item.key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
