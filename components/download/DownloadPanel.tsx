"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ClipboardText, DownloadSimple, MagicWand, MusicNotes, SpeakerSlash, X } from "@phosphor-icons/react";
import { AUDIO_BITRATES, AUDIO_FORMATS, VIDEO_QUALITIES, type DownloadMode, type ResolveResult } from "@/lib/cobalt/types";
import { extractUrl, validateUrl } from "@/lib/security/url";
import { readLinkFromHash } from "@/lib/links/share";
import { detectPlatform, platformLabel } from "@/lib/platforms";
import { format } from "@/lib/i18n";
import { useI18n } from "@/lib/client/i18n";
import { requestResolve } from "@/lib/client/resolve";
import { triggerDownload } from "@/lib/client/trigger-download";
import { getTurnstileToken } from "@/lib/client/turnstile";
import { useEngineInfo } from "@/lib/client/engine-info";
import { fetchPreview } from "@/lib/client/preview";
import { loadSettings, type Settings } from "@/lib/storage/settings";
import { setSettings, useSettings } from "@/lib/client/settings-store";
import { addHistory } from "@/lib/storage/history";
import type { LinkPreview } from "@/lib/preview/types";
import { PlatformIcon } from "./PlatformIcon";
import { SelectField } from "./fields";
import { ResultCard } from "./ResultCard";
import { PickerGrid } from "./PickerGrid";
import { ErrorNotice } from "./ErrorNotice";

type Status = "idle" | "loading" | "done";

const MODES: { id: DownloadMode; icon: typeof MagicWand }[] = [
  { id: "auto", icon: MagicWand },
  { id: "audio", icon: MusicNotes },
  { id: "mute", icon: SpeakerSlash },
];

const isTypingTarget = (el: Element | null) =>
  !!el && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || (el as HTMLElement).isContentEditable);

export function DownloadPanel() {
  const { t } = useI18n();
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const { info } = useEngineInfo();

  const [value, setValue] = useState("");
  const settings = useSettings();
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<ResolveResult | null>(null);
  const [preview, setPreview] = useState<LinkPreview | null>(null);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [dropKey, setDropKey] = useState(0);

  const platform = detectPlatform(extractUrl(value) ?? "");
  const newTabForPicker = !(info?.alwaysProxy ?? false);

  const updateSettings = (patch: Partial<Settings>) => setSettings(patch);

  const submit = useCallback(
    async (raw: string) => {
      const url = extractUrl(raw);
      if (!url || !validateUrl(url).ok) {
        setInlineError(t.form.invalidUrl);
        inputRef.current?.focus();
        return;
      }
      setInlineError(null);
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const current = loadSettings();
      setStatus("loading");
      setResult(null);
      setPreview(null);

      if (current.showPreview) {
        fetchPreview(url, controller.signal).then((p) => !controller.signal.aborted && setPreview(p));
      }

      let res: ResolveResult;
      try {
        const turnstileToken = await getTurnstileToken().catch(() => undefined);
        res = await requestResolve(url, current, { turnstileToken, signal: controller.signal });
      } catch {
        return; // dibatalkan oleh permintaan yang lebih baru
      }
      if (controller.signal.aborted) return;

      setResult(res);
      setStatus("done");

      if (res.kind === "file") {
        setDropKey((k) => k + 1);
        if (res.via === "tunnel") triggerDownload(res.url, res.filename);
      }
      if (res.kind !== "error" && current.keepHistory) {
        addHistory({ url, filename: res.kind === "file" ? res.filename : "", service: detectPlatform(url) });
      }
    },
    [t.form.invalidUrl],
  );

  const submitText = useCallback(
    (text: string) => {
      const url = extractUrl(text);
      if (url) {
        setValue(url);
        void submit(url);
      } else {
        setValue(text.trim());
        setInlineError(t.form.invalidUrl);
      }
    },
    [submit, t.form.invalidUrl],
  );

  // Link dari Share Target (/bagikan) atau riwayat: /#u=<link> (fragmen tidak pernah sampai ke server).
  useEffect(() => {
    const take = () => {
      if (window.location.hash === "#bagikan-kosong") {
        window.history.replaceState(null, "", window.location.pathname);
        setInlineError(t.share.none);
        return;
      }
      const shared = readLinkFromHash(window.location.hash);
      if (!shared) return;
      window.history.replaceState(null, "", window.location.pathname);
      queueMicrotask(() => submitText(shared));
    };
    take();
    window.addEventListener("hashchange", take);
    return () => window.removeEventListener("hashchange", take);
  }, [submitText, t.share.none]);

  // Ctrl/Cmd+V di mana saja (di luar kolom isian) langsung memproses link.
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      if (isTypingTarget(document.activeElement)) return;
      const text = event.clipboardData?.getData("text") ?? "";
      if (!text.trim()) return;
      event.preventDefault();
      submitText(text);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [submitText]);

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) submitText(text);
      else inputRef.current?.focus();
    } catch {
      setInlineError(t.form.pasteDenied);
      inputRef.current?.focus();
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void submit(value);
  }

  const loading = status === "loading";
  const describedBy = `${uid}-hint`;

  return (
    <div className="gate mt-8 p-3 sm:p-5 md:mt-10 md:p-6">
      <form onSubmit={onSubmit} noValidate aria-busy={loading}>
        <label htmlFor={`${uid}-url`} className="sr-only">
          {t.form.label}
        </label>
        <div className="flex items-stretch gap-2">
          <div className="relative flex min-w-0 flex-1 items-center rounded-[var(--radius-control)] border border-line-strong bg-paper transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25">
            <PlatformIcon id={platform} size={22} className={`ml-3.5 shrink-0 ${platform ? "text-ink" : "text-muted"}`} />
            <input
              ref={inputRef}
              id={`${uid}-url`}
              type="url"
              inputMode="url"
              enterKeyHint="go"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={t.form.placeholder}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (inlineError) setInlineError(null);
              }}
              aria-invalid={inlineError ? true : undefined}
              aria-describedby={describedBy}
              className="h-14 min-w-0 flex-1 bg-transparent px-3 text-base text-ink placeholder:text-muted focus:outline-none"
            />
            {value ? (
              <button
                type="button"
                onClick={() => {
                  setValue("");
                  setResult(null);
                  setStatus("idle");
                  inputRef.current?.focus();
                }}
                className="mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-paper-2 hover:text-ink"
                aria-label={t.form.clear}
              >
                <X size={18} aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <button
            type="button"
            onClick={pasteFromClipboard}
            className="inline-flex h-14 shrink-0 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong bg-panel px-3.5 font-medium text-ink transition-colors hover:bg-paper-2 active:translate-y-px sm:px-4"
            aria-label={t.form.pasteFull}
          >
            <ClipboardText size={22} aria-hidden="true" />
            <span className="hidden sm:inline">{t.form.paste}</span>
          </button>
        </div>

        <p id={describedBy} className={`mt-2 min-h-6 px-1 text-sm ${inlineError ? "text-danger" : "text-muted"}`} aria-live="polite">
          {inlineError ?? (value ? (platform ? format(t.form.detected, { platform: platformLabel(platform) }) : t.form.unknownPlatform) : "")}
        </p>

        <fieldset className="mt-2">
          <legend className="sr-only">{t.form.options}</legend>
          <div className="flex flex-col gap-4">
            <div role="radiogroup" aria-label={t.form.mode} className="grid grid-cols-3 gap-1 rounded-[22px] bg-paper-2 p-1 sm:rounded-full">
              {MODES.map(({ id, icon: Icon }) => {
                const active = settings.mode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => updateSettings({ mode: id })}
                    className={`inline-flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1.5 text-[0.8rem] font-medium leading-tight sm:min-h-11 sm:flex-row sm:gap-1.5 sm:px-2 sm:text-sm transition-[background-color,color,box-shadow] duration-[var(--dur-base)] ${
                      active ? "bg-panel text-ink shadow-[0_1px_2px_var(--color-shadow)]" : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    <Icon size={18} weight={active ? "bold" : "regular"} aria-hidden="true" className="shrink-0" />
                    <span className="max-w-full text-center sm:truncate">{t.form.modes[id]}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-4 md:flex-row md:items-end">
            {settings.mode === "audio" ? (
              <>
                <SelectField
                  id={`${uid}-format`}
                  label={t.form.audioFormat}
                  value={settings.audioFormat}
                  onChange={(e) => updateSettings({ audioFormat: e.target.value as Settings["audioFormat"] })}
                >
                  {AUDIO_FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f === "best" ? t.form.audioFormatBest : f.toUpperCase()}
                    </option>
                  ))}
                </SelectField>
                <SelectField
                  id={`${uid}-bitrate`}
                  label={t.form.bitrate}
                  value={settings.audioBitrate}
                  disabled={settings.audioFormat === "best" || settings.audioFormat === "wav"}
                  onChange={(e) => updateSettings({ audioBitrate: e.target.value as Settings["audioBitrate"] })}
                >
                  {AUDIO_BITRATES.map((b) => (
                    <option key={b} value={b}>
                      {b} kbps
                    </option>
                  ))}
                </SelectField>
              </>
            ) : (
              <SelectField
                id={`${uid}-quality`}
                label={t.form.quality}
                value={settings.videoQuality}
                onChange={(e) => updateSettings({ videoQuality: e.target.value as Settings["videoQuality"] })}
              >
                {VIDEO_QUALITIES.map((q) => (
                  <option key={q} value={q}>
                    {q === "max" ? t.form.qualityMax : q === "4320" ? "8K" : q === "2160" ? "4K" : `${q}p`}
                  </option>
                ))}
              </SelectField>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-accent px-8 text-[1.05rem] font-semibold text-accent-ink transition-colors hover:bg-accent-hover active:translate-y-px disabled:cursor-progress disabled:opacity-80 md:min-w-44"
            >
              <DownloadSimple size={20} weight="bold" aria-hidden="true" />
              {loading ? t.form.submitting : t.form.submit}
            </button>
            </div>
          </div>
        </fieldset>
      </form>

      <div className="mt-5 empty:hidden" aria-live="polite">
        {loading ? (
          <div className="flex items-center gap-4 rounded-[var(--radius-control)] border border-line p-4" aria-label={t.form.submitting}>
            <div className="skeleton h-14 w-14 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-1/3" />
              <div className="skeleton h-4 w-2/3" />
            </div>
          </div>
        ) : null}
        {!loading && result?.kind === "file" ? <ResultCard result={result} dropKey={dropKey} preview={preview} /> : null}
        {!loading && result?.kind === "picker" ? <PickerGrid picker={result} newTab={newTabForPicker} /> : null}
        {!loading && result?.kind === "error" ? <ErrorNotice error={result} onRetry={() => void submit(value)} /> : null}
      </div>
      {!loading && result?.kind === "file" && result.via === "tunnel" ? (
        <p className="mt-3 px-1 text-sm text-muted">{t.result.expires}</p>
      ) : null}
    </div>
  );
}
