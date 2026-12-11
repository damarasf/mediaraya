"use client";

import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";
import { errorGroup } from "@/lib/cobalt/errors";
import type { ResolveError } from "@/lib/cobalt/types";
import { format } from "@/lib/i18n";
import { useI18n } from "@/lib/client/i18n";

const NO_RETRY = new Set(["invalid_link", "unsupported", "private", "age", "paid", "drm", "local_processing", "engine_auth", "audio_not_supported"]);

export function ErrorNotice({ error, onRetry }: { error: ResolveError; onRetry?: () => void }) {
  const { t } = useI18n();
  const group = errorGroup(error.code);
  const copy = t.errors.groups[group];
  const hint = format(copy.hint, {
    seconds: error.retryAfter ?? 60,
    limit: error.limit ? Math.round(error.limit / 60) : "",
  });

  return (
    <div role="alert" className="flex gap-3 rounded-[var(--radius-control)] border border-danger/30 bg-danger-soft p-4">
      <WarningCircle size={24} weight="fill" className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{copy.title}</p>
        <p className="mt-0.5 text-[0.95rem] text-ink-2">{hint}</p>
        {onRetry && !NO_RETRY.has(group) ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong bg-panel px-4 font-medium text-ink transition-colors hover:bg-paper-2 active:translate-y-px"
          >
            <ArrowClockwise size={18} aria-hidden="true" />
            {t.errors.retry}
          </button>
        ) : null}
      </div>
    </div>
  );
}
