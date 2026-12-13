"use client";

import { useState } from "react";
import { CheckCircle, Circle, DownloadSimple, FilmStrip, Image as ImageIcon, MusicNotes } from "@phosphor-icons/react";
import { format, formatCount } from "@/lib/i18n";
import { useI18n } from "@/lib/client/i18n";
import { triggerDownload } from "@/lib/client/trigger-download";
import type { ResolveResult } from "@/lib/cobalt/types";

type Picker = Extract<ResolveResult, { kind: "picker" }>;

const extFor = (type: string) => (type === "photo" ? "jpg" : type === "gif" ? "gif" : "mp4");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function PickerGrid({ picker, newTab }: { picker: Picker; newTab: boolean }) {
  const { t } = useI18n();
  const [selected, setSelected] = useState<Set<number>>(() => new Set(picker.items.map((_, i) => i)));
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const allSelected = selected.size === picker.items.length;

  const toggle = (i: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  async function downloadSelected() {
    const indexes = [...selected].sort((a, b) => a - b);
    setProgress({ done: 0, total: indexes.length });
    for (const [n, i] of indexes.entries()) {
      const item = picker.items[i];
      triggerDownload(item.url, `mediaraya-${i + 1}.${extFor(item.type)}`, { newTab });
      setProgress({ done: n + 1, total: indexes.length });
      await sleep(650);
    }
    setTimeout(() => setProgress(null), 1500);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-semibold text-ink">{formatCount(t.result.pickerTitle, picker.items.length)}</p>
          <p className="text-sm text-muted">{t.result.pickerHint}</p>
        </div>
        <button
          type="button"
          onClick={() => setSelected(allSelected ? new Set() : new Set(picker.items.map((_, i) => i)))}
          className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-accent-text hover:bg-accent-soft"
        >
          {allSelected ? t.result.selectNone : t.result.selectAll}
        </button>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {picker.items.map((item, i) => {
          const isOn = selected.has(i);
          const TypeIcon = item.type === "photo" ? ImageIcon : FilmStrip;
          return (
            <li key={item.url + i} className="min-w-0">
              <button
                type="button"
                aria-pressed={isOn}
                onClick={() => toggle(i)}
                className={`group relative block aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-control)] border-2 bg-paper-2 transition-[border-color,transform] active:scale-[0.98] ${
                  isOn ? "border-accent" : "border-transparent"
                }`}
              >
                {item.thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-muted">
                    <TypeIcon size={36} aria-hidden="true" />
                  </span>
                )}
                <span className="absolute right-2 top-2 rounded-full bg-panel text-accent shadow-sm">
                  {isOn ? <CheckCircle size={28} weight="fill" aria-hidden="true" /> : <Circle size={28} className="text-muted" aria-hidden="true" />}
                </span>
                <span className="sr-only">
                  {format(t.result.item, { n: i + 1 })}, {t.result.itemType[item.type]}
                </span>
              </button>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="text-sm text-muted">
                  {t.result.itemType[item.type]} {i + 1}
                </span>
                <button
                  type="button"
                  onClick={() => triggerDownload(item.url, `mediaraya-${i + 1}.${extFor(item.type)}`, { newTab })}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-2 hover:bg-paper-2 hover:text-ink"
                  aria-label={`${t.result.download}: ${format(t.result.item, { n: i + 1 })}`}
                >
                  <DownloadSimple size={20} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          disabled={selected.size === 0 || progress !== null}
          onClick={downloadSelected}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-accent px-5 font-semibold text-accent-ink transition-colors hover:bg-accent-hover active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
        >
          <DownloadSimple size={20} weight="bold" aria-hidden="true" />
          {progress
            ? format(t.result.downloading, { done: progress.done, total: progress.total })
            : formatCount(t.result.downloadSelected, selected.size)}
        </button>
        {picker.audio ? (
          <button
            type="button"
            onClick={() => triggerDownload(picker.audio!.url, picker.audio!.filename, { newTab })}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-line-strong bg-panel px-5 font-medium text-ink hover:bg-paper-2 active:translate-y-px"
          >
            <MusicNotes size={20} aria-hidden="true" />
            {t.result.downloadAudio}
          </button>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {progress ? format(t.result.downloading, { done: progress.done, total: progress.total }) : ""}
      </p>
    </div>
  );
}
