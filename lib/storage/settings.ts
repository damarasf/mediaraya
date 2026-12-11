import {
  AUDIO_BITRATES, AUDIO_FORMATS, DOWNLOAD_MODES, FILENAME_STYLES, VIDEO_QUALITIES, type ResolveOptions,
} from "@/lib/cobalt/types";
import { browserStorage, readJson, writeJson, type KeyValueStorage } from "./local";

export type Settings = ResolveOptions & { keepHistory: boolean; showPreview: boolean };

export const SETTINGS_KEY = "mr:settings";

export const DEFAULT_SETTINGS: Settings = {
  mode: "auto",
  videoQuality: "1080",
  audioFormat: "mp3",
  audioBitrate: "128",
  filenameStyle: "basic",
  keepHistory: true,
  showPreview: true,
};

const oneOf = <T extends readonly string[]>(list: T, v: unknown, fallback: T[number]): T[number] =>
  typeof v === "string" && (list as readonly string[]).includes(v) ? v : fallback;
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);

export function isMobileViewport(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(max-width: 768px)").matches === true;
}

export function loadSettings(storage: KeyValueStorage = browserStorage(), env = { mobile: isMobileViewport() }): Settings {
  const base: Settings = { ...DEFAULT_SETTINGS, videoQuality: env.mobile ? "720" : DEFAULT_SETTINGS.videoQuality };
  const raw = readJson(storage, SETTINGS_KEY);
  if (typeof raw !== "object" || raw === null) return base;
  const s = raw as Record<string, unknown>;
  return {
    mode: oneOf(DOWNLOAD_MODES, s.mode, base.mode),
    videoQuality: oneOf(VIDEO_QUALITIES, s.videoQuality, base.videoQuality),
    audioFormat: oneOf(AUDIO_FORMATS, s.audioFormat, base.audioFormat),
    audioBitrate: oneOf(AUDIO_BITRATES, s.audioBitrate, base.audioBitrate),
    filenameStyle: oneOf(FILENAME_STYLES, s.filenameStyle, base.filenameStyle),
    keepHistory: bool(s.keepHistory, base.keepHistory),
    showPreview: bool(s.showPreview, base.showPreview),
  };
}

export function saveSettings(settings: Settings, storage: KeyValueStorage = browserStorage()): boolean {
  return writeJson(storage, SETTINGS_KEY, settings);
}
