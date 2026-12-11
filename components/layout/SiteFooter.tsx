"use client";

import Link from "next/link";
import { useI18n } from "@/lib/client/i18n";
import { EngineStatus } from "./EngineStatus";

export function SiteFooter() {
  const { t } = useI18n();
  const links = [
    { href: "/tentang", label: t.footer.about },
    { href: "/ketentuan", label: t.footer.terms },
    { href: "/privasi", label: t.footer.privacy },
    { href: "/hak-cipta", label: t.footer.copyright },
  ];

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted sm:px-6 md:flex-row md:items-center md:justify-between">
        <p>
          <span className="font-semibold text-ink">Mediaraya</span>
          <span className="mx-2" aria-hidden="true">/</span>
          {t.footer.tagline}
        </p>
        <nav aria-label={t.footer.about}>
          <ul className="flex flex-wrap items-center gap-x-1 gap-y-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-11 items-center rounded-full px-3 hover:bg-paper-2 hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <EngineStatus />
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
