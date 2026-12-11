"use client";

import { useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { reuseHref } from "@/lib/links/share";
import { ArrowClockwise, ArrowSquareOut, CheckCircle, CircleNotch, Clock, Stop, Stack, WarningCircle } from "@phosphor-icons/react";
import { dedupeLinks } from "@/lib/links/normalize";
import { detectPlatform } from "@/lib/platforms";
import { errorGroup } from "@/lib/cobalt/errors";
import { format } from "@/lib/i18n";
import { useI18n } from "@/lib/client/i18n";
import { requestResolve } from "@/lib/client/resolve";
import { turnstileToken } from "@/lib/client/turnstile";
import { triggerDownload } from "@/lib/client/trigger-download";
import { loadSettings } from "@/lib/storage/settings";
import { addHistory } from "@/lib/storage/history";
import { runBulk, type BulkItem, type BulkStatus } from "@/lib/client/bulk-runner";
import { PlatformIcon } from "@/components/download/PlatformIcon";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const STATUS_ICON: Record<BulkStatus, typeof Clock> = {
  queued: Clock,
  working: CircleNotch,
  done: CheckCircle,
  picker: Stack,
  error: WarningCircle,
};

export function BulkQueue() {
  const { t } = useI18n();
  const uid = useId();
  const [text, setText] = useState("");
  const [items, setItems] = useState<BulkItem[]>([]);
  const [running, setRunning] = useState(false);
  const stopRef = useRef(false);

  const parsed = useMemo(() => dedupeLinks(text.split(/\r?\n/)), [text]);
  const done = items.filter((i) => i.status === "done").length;
  const failed = items.filter((i) => i.status === "error").length;

  async function run(start: BulkItem[]) {
    const settings = loadSettings();
    stopRef.current = false;
    setRunning(true);
    setItems(start);
    await runBulk(start, {
      resolve: (url) => requestResolve(url, settings, { getToken: turnstileToken }),
      onUpdate: setItems,
      sleep,
      shouldStop: () => stopRef.current,
      onFile: async (result, url) => {
        if (settings.keepHistory) addHistory({ url, filename: result.filename, service: detectPlatform(url) });
        if (result.via === "tunnel") {
          triggerDownload(result.url, result.filename);
          await sleep(900);
        }
      },
    });
    setRunning(false);
  }

  return (
    <div className="mt-8">
      <label htmlFor={`${uid}-links`} className="text-sm font-medium text-ink-2">
        {t.bulk.label}
      </label>
      <textarea
        id={`${uid}-links`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={7}
        spellCheck={false}
        autoCapitalize="off"
        placeholder={t.bulk.placeholder}
        disabled={running}
        className="mt-2 w-full resize-y rounded-[var(--radius-control)] border border-line-strong bg-paper p-4 font-mono text-[0.95rem] leading-relaxed text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:opacity-70"
      />
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        {format(t.bulk.count, { count: parsed.links.length })}
        {parsed.duplicates ? `, ${format(t.bulk.duplicates, { count: parsed.duplicates })}` : ""}
        {parsed.invalid ? `, ${format(t.bulk.invalid, { count: parsed.invalid })}` : ""}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {running ? (
          <button
            type="button"
            onClick={() => (stopRef.current = true)}
            className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong bg-panel px-5 font-semibold text-ink hover:bg-paper-2"
          >
            <Stop size={20} aria-hidden="true" />
            {t.bulk.stop}
          </button>
        ) : (
          <button
            type="button"
            disabled={parsed.links.length === 0}
            onClick={() => run(parsed.links.map((url) => ({ url, status: "queued" })))}
            className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-control)] bg-accent px-6 font-semibold text-accent-ink hover:bg-accent-hover active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
          >
            {t.bulk.start}
          </button>
        )}
        {!running && failed > 0 ? (
          <button
            type="button"
            onClick={() => run(items.map((i) => (i.status === "error" ? { url: i.url, status: "queued" } : i)))}
            className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong bg-panel px-5 font-medium text-ink hover:bg-paper-2"
          >
            <ArrowClockwise size={20} aria-hidden="true" />
            {t.bulk.retryFailed}
          </button>
        ) : null}
        {!running && (text || items.length) ? (
          <button
            type="button"
            onClick={() => {
              setText("");
              setItems([]);
            }}
            className="inline-flex h-12 items-center rounded-[var(--radius-control)] px-4 font-medium text-ink-2 hover:bg-paper-2 hover:text-ink"
          >
            {t.bulk.clear}
          </button>
        ) : null}
      </div>

      {items.length ? (
        <section className="mt-8" aria-label={t.bulk.title}>
          <p className="text-sm font-medium text-ink-2" role="status">
            {format(t.bulk.summary, { done, failed, total: items.length })}
          </p>
          <ol className="mt-3 divide-y divide-line rounded-[var(--radius-control)] border border-line bg-panel">
            {items.map((item, index) => {
              const Icon = STATUS_ICON[item.status];
              const error = item.result?.kind === "error" ? item.result : null;
              const file = item.result?.kind === "file" ? item.result : null;
              return (
                <li key={item.url + index} className="flex items-center gap-3 px-4 py-3">
                  <PlatformIcon id={detectPlatform(item.url)} size={20} className="shrink-0 text-ink-2" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-sm text-ink">{file?.filename || item.url}</p>
                    <p className={`flex items-start gap-1.5 text-sm ${item.status === "error" ? "text-danger" : "text-muted"}`}>
                      <Icon size={16} aria-hidden="true" className={`mt-0.5 shrink-0 ${item.status === "working" ? "animate-spin" : ""}`} />
                      {error ? t.errors.groups[errorGroup(error.code)].title : item.status === "picker" ? t.bulk.pickerNote : t.bulk.status[item.status]}
                    </p>
                  </div>
                  {file && file.via === "redirect" ? (
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-accent-text hover:bg-accent-soft"
                    >
                      <ArrowSquareOut size={18} aria-hidden="true" />
                      {t.result.openNew}
                    </a>
                  ) : null}
                  {item.status === "picker" ? (
                    <Link
                      href={reuseHref(item.url)}
                      className="inline-flex h-11 items-center rounded-full px-3 text-sm font-medium text-accent-text hover:bg-accent-soft"
                    >
                      {t.bulk.openSingle}
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
