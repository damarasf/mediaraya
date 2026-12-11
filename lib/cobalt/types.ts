export const DOWNLOAD_MODES = ["auto", "audio", "mute"] as const;
export const VIDEO_QUALITIES = ["max", "4320", "2160", "1440", "1080", "720", "480", "360", "240", "144"] as const;
export const AUDIO_FORMATS = ["best", "mp3", "ogg", "wav", "opus"] as const;
/** cobalt juga menerima "8"; Mediaraya membatasi 64 sampai 320 kbps. */
export const AUDIO_BITRATES = ["320", "256", "128", "96", "64"] as const;
export const FILENAME_STYLES = ["basic", "classic", "pretty", "nerdy"] as const;

export type DownloadMode = (typeof DOWNLOAD_MODES)[number];
export type VideoQuality = (typeof VIDEO_QUALITIES)[number];
export type AudioFormat = (typeof AUDIO_FORMATS)[number];
export type AudioBitrate = (typeof AUDIO_BITRATES)[number];
export type FilenameStyle = (typeof FILENAME_STYLES)[number];

export type ResolveOptions = {
  mode: DownloadMode;
  videoQuality: VideoQuality;
  audioFormat: AudioFormat;
  audioBitrate: AudioBitrate;
  filenameStyle: FilenameStyle;
};

export type PickerItem = { type: "photo" | "video" | "gif"; url: string; thumb?: string };

export type ResolveResult =
  | { kind: "file"; via: "tunnel" | "redirect"; url: string; filename: string }
  | { kind: "picker"; items: PickerItem[]; audio?: { url: string; filename: string } }
  | { kind: "error"; code: string; service?: string; limit?: number; retryAfter?: number };

export type ResolveError = Extract<ResolveResult, { kind: "error" }>;
