"use client";

import { ArrowSquareOut, DownloadSimple } from "@phosphor-icons/react";
import { LogoMark } from "@/components/brand/LogoMark";
import { useI18n } from "@/lib/client/i18n";
import { triggerDownload } from "@/lib/client/trigger-download";
import type { ResolveResult } from "@/lib/cobalt/types";
import type { LinkPreview } from "@/lib/preview/types";

type FileResult = Extract<ResolveResult, { kind: "file" }>;

export function ResultCard({ result, dropKey, preview }: { result: FileResult; dropKey: number; preview?: LinkPreview | null }) {
  const { t } = useI18n();
  const newTab = result.via === "redirect";

  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius-control)] border border-line bg-paper p-4 sm:flex-row sm:items-center">
      {preview?.thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview.thumb}
          alt=""
          width={160}
          height={90}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="aspect-video w-full rounded-[10px] bg-paper-2 object-cover sm:w-40"
        />
      ) : (
        <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent-soft text-ink sm:inline-flex">
          <LogoMark dropKey={dropKey} className="h-8 w-8" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-accent-text">{t.result.ready}</p>
        {preview?.title ? <p className="mt-0.5 line-clamp-2 font-semibold text-ink">{preview.title}</p> : null}
        <p className="mt-0.5 break-all font-mono text-sm text-ink-2">{result.filename || "media"}</p>
        <p className="mt-1 text-sm text-muted">{newTab ? t.result.viaRedirect : t.result.viaTunnel}</p>
      </div>
      <div className="flex shrink-0 flex-col gap-2">
        <button
          type="button"
          onClick={() => triggerDownload(result.url, result.filename, { newTab })}
          className={`inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] px-5 font-semibold transition-colors active:translate-y-px ${
            newTab
              ? "bg-accent text-accent-ink hover:bg-accent-hover"
              : "border border-line-strong bg-panel text-ink hover:bg-paper-2"
          }`}
        >
          {newTab ? <ArrowSquareOut size={20} aria-hidden="true" /> : <DownloadSimple size={20} weight="bold" aria-hidden="true" />}
          {newTab ? t.result.openNew : t.result.again}
        </button>
      </div>
    </div>
  );
}
