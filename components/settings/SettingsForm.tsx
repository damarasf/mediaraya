"use client";

import { useId } from "react";
import { AUDIO_BITRATES, AUDIO_FORMATS, DOWNLOAD_MODES, FILENAME_STYLES, VIDEO_QUALITIES } from "@/lib/cobalt/types";
import { useI18n } from "@/lib/client/i18n";
import { resetSettings, setSettings, useSettings } from "@/lib/client/settings-store";
import type { Settings } from "@/lib/storage/settings";
import { SelectField } from "@/components/download/fields";

function Toggle({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0">
        <label htmlFor={id} className="font-medium text-ink">
          {label}
        </label>
        {hint ? (
          <p id={`${id}-hint`} className="mt-0.5 text-sm text-muted">
            {hint}
          </p>
        ) : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors duration-[var(--dur-base)] ${
          checked ? "border-accent bg-accent" : "border-line-strong bg-paper-2"
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-6 w-6 rounded-full bg-panel shadow-sm transition-transform duration-[var(--dur-base)] ${
            checked ? "translate-x-7" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

const qualityLabel = (q: string, max: string) => (q === "max" ? max : q === "4320" ? "8K" : q === "2160" ? "4K" : `${q}p`);

export function SettingsForm() {
  const { t } = useI18n();
  const uid = useId();
  const s = useSettings();
  const set = (patch: Partial<Settings>) => setSettings(patch);

  return (
    <div className="mt-8 space-y-10">
      <section aria-labelledby={`${uid}-defaults`}>
        <h2 id={`${uid}-defaults`} className="text-xl font-semibold text-ink">
          {t.settings.defaults}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SelectField id={`${uid}-mode`} label={t.form.mode} value={s.mode} onChange={(e) => set({ mode: e.target.value as Settings["mode"] })}>
            {DOWNLOAD_MODES.map((m) => (
              <option key={m} value={m}>
                {t.form.modes[m]}
              </option>
            ))}
          </SelectField>
          <SelectField id={`${uid}-quality`} label={t.form.quality} value={s.videoQuality} onChange={(e) => set({ videoQuality: e.target.value as Settings["videoQuality"] })}>
            {VIDEO_QUALITIES.map((q) => (
              <option key={q} value={q}>
                {qualityLabel(q, t.form.qualityMax)}
              </option>
            ))}
          </SelectField>
          <SelectField id={`${uid}-format`} label={t.form.audioFormat} value={s.audioFormat} onChange={(e) => set({ audioFormat: e.target.value as Settings["audioFormat"] })}>
            {AUDIO_FORMATS.map((f) => (
              <option key={f} value={f}>
                {f === "best" ? t.form.audioFormatBest : f.toUpperCase()}
              </option>
            ))}
          </SelectField>
          <SelectField id={`${uid}-bitrate`} label={t.form.bitrate} value={s.audioBitrate} onChange={(e) => set({ audioBitrate: e.target.value as Settings["audioBitrate"] })}>
            {AUDIO_BITRATES.map((b) => (
              <option key={b} value={b}>
                {b} kbps
              </option>
            ))}
          </SelectField>
        </div>
      </section>

      <section aria-labelledby={`${uid}-filename`}>
        <h2 id={`${uid}-filename`} className="text-xl font-semibold text-ink">
          {t.settings.filename}
        </h2>
        <p className="mt-1 text-sm text-muted">{t.settings.filenameHint}</p>
        <div role="radiogroup" aria-labelledby={`${uid}-filename`} className="mt-4 flex flex-wrap gap-2">
          {FILENAME_STYLES.map((style) => {
            const active = s.filenameStyle === style;
            return (
              <button
                key={style}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => set({ filenameStyle: style })}
                className={`inline-flex h-11 items-center rounded-full border px-5 font-medium transition-colors ${
                  active ? "border-accent bg-accent-soft text-ink" : "border-line-strong bg-panel text-ink-2 hover:text-ink"
                }`}
              >
                {t.settings.filenameStyles[style]}
              </button>
            );
          })}
        </div>
      </section>

      <section className="divide-y divide-line border-y border-line">
        <Toggle id={`${uid}-history`} label={t.settings.history} checked={s.keepHistory} onChange={(v) => set({ keepHistory: v })} />
        <Toggle id={`${uid}-preview`} label={t.settings.preview} hint={t.settings.previewHint} checked={s.showPreview} onChange={(v) => set({ showPreview: v })} />
      </section>

      <button
        type="button"
        onClick={resetSettings}
        className="inline-flex h-11 items-center rounded-[var(--radius-control)] border border-line-strong bg-panel px-5 font-medium text-ink hover:bg-paper-2 active:translate-y-px"
      >
        {t.settings.reset}
      </button>
    </div>
  );
}
