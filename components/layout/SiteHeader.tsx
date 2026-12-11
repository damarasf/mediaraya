"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { useI18n } from "@/lib/client/i18n";
import { NAV_ITEMS, isActive } from "./nav-items";
import { ThemeToggle } from "./ThemeToggle";
import { LangSwitch } from "./LangSwitch";

export function SiteHeader() {
  const { t } = useI18n();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur-sm supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="-ml-1 rounded-[var(--radius-control)] p-1" aria-label="Mediaraya">
          <Logo />
        </Link>
        <nav aria-label={t.nav.main} className="ml-6 hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex h-10 items-center rounded-full px-4 text-[0.95rem] font-medium transition-colors duration-[var(--dur-fast)] ${
                      active ? "bg-accent-soft text-accent-text" : "text-ink-2 hover:bg-paper-2 hover:text-ink"
                    }`}
                  >
                    {t.nav[item.key]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <LangSwitch />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
