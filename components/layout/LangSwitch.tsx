"use client";

import { Translate } from "@phosphor-icons/react";
import { useI18n } from "@/lib/client/i18n";
import { LOCALE_COOKIE } from "@/lib/i18n";

export function LangSwitch() {
  const { locale, t } = useI18n();
  const next = locale === "id" ? "en" : "id";

  return (
    <button
      type="button"
      lang={next}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
        window.location.reload();
      }}
      className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-ink-2 transition-colors duration-[var(--dur-fast)] hover:bg-paper-2 hover:text-ink active:scale-[0.97]"
      aria-label={`${t.lang.label}: ${t.lang.switchTo}`}
    >
      <Translate size={20} aria-hidden="true" />
      <span className="uppercase tracking-wide">{next}</span>
    </button>
  );
}
