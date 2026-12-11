"use client";

import { useState } from "react";
import Link from "next/link";
import { reuseHref } from "@/lib/links/share";
import { ArrowClockwise, ClockCounterClockwise, Trash, X } from "@phosphor-icons/react";
import { useI18n } from "@/lib/client/i18n";
import { useHistory } from "@/lib/client/history-store";
import { clearHistory, removeHistory, restoreHistory, type HistoryEntry } from "@/lib/storage/history";
import { platformLabel } from "@/lib/platforms";
import { PlatformIcon } from "@/components/download/PlatformIcon";

function useFormatters(locale: string) {
  const date = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (at: number) => date.format(new Date(at));
}

export function HistoryList() {
  const { t, locale } = useI18n();
  const entries = useHistory();
  const [undo, setUndo] = useState<HistoryEntry[] | null>(null);
  const when = useFormatters(locale);

  const clearAll = () => {
    setUndo(entries);
    clearHistory();
  };

  return (
    <div className="mt-8">
      {undo ? (
        <div role="status" className="mb-4 flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-line bg-panel px-4 py-2">
          <span className="text-ink-2">{t.history.removed}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                restoreHistory(undo);
                setUndo(null);
              }}
              className="inline-flex h-11 items-center rounded-full px-4 font-semibold text-accent-text hover:bg-accent-soft"
            >
              {t.common.undo}
            </button>
            <button
              type="button"
              onClick={() => setUndo(null)}
              aria-label={t.common.close}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-paper-2 hover:text-ink"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {entries.length === 0 ? (
        !undo ? (
          <div className="gate flex flex-col items-start gap-4 p-6 md:p-8">
            <ClockCounterClockwise size={32} className="text-accent" aria-hidden="true" />
            <p className="max-w-[40ch] text-lg text-ink-2">{t.history.empty}</p>
            <Link
              href="/"
              className="inline-flex h-12 items-center rounded-[var(--radius-control)] bg-accent px-6 font-semibold text-accent-ink hover:bg-accent-hover active:translate-y-px"
            >
              {t.history.emptyCta}
            </Link>
          </div>
        ) : null
      ) : (
        <>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-danger hover:bg-danger-soft"
            >
              <Trash size={18} aria-hidden="true" />
              {t.history.clear}
            </button>
          </div>
          <ul className="mt-2 divide-y divide-line rounded-[var(--radius-control)] border border-line bg-panel">
            {entries.map((entry) => (
              <li key={entry.id} className="flex items-center gap-3 px-4 py-3">
                <PlatformIcon id={entry.service} size={22} className="shrink-0 text-ink-2" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{entry.filename || entry.url}</p>
                  <p className="truncate text-sm text-muted">
                    {entry.service ? `${platformLabel(entry.service)}, ` : ""}
                    <time dateTime={new Date(entry.at).toISOString()}>{when(entry.at)}</time>
                  </p>
                </div>
                <Link
                  href={reuseHref(entry.url)}
                  aria-label={`${t.history.reuse}: ${entry.filename || entry.url}`}
                  className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-accent-text hover:bg-accent-soft"
                >
                  <ArrowClockwise size={18} aria-hidden="true" />
                  <span className="hidden sm:inline">{t.history.reuse}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => removeHistory(entry.id)}
                  aria-label={`${t.history.remove}: ${entry.filename || entry.url}`}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-paper-2 hover:text-ink"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
