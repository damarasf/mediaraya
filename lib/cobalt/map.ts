import type { PickerItem, ResolveOptions, ResolveResult } from "./types";

const PICKER_TYPES = new Set(["photo", "video", "gif"]);
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string | undefined => (typeof v === "string" && v.length > 0 ? v : undefined);

export function toCobaltBody(url: string, o: ResolveOptions, extra: { alwaysProxy?: boolean } = {}): Record<string, unknown> {
  return {
    ...(extra.alwaysProxy ? { alwaysProxy: true } : {}),
    url,
    downloadMode: o.mode,
    videoQuality: o.videoQuality,
    audioFormat: o.audioFormat,
    audioBitrate: o.audioBitrate,
    filenameStyle: o.filenameStyle,
    localProcessing: "disabled",
  };
}

/** Normalkan respons POST / cobalt menjadi ResolveResult milik Mediaraya. */
export function mapCobaltResponse(json: unknown): ResolveResult {
  const unknown: ResolveResult = { kind: "error", code: "unknown_response" };
  if (!isRecord(json)) return unknown;

  switch (json.status) {
    case "tunnel":
    case "redirect": {
      const url = str(json.url);
      if (!url) return unknown;
      return { kind: "file", via: json.status, url, filename: str(json.filename) ?? "" };
    }
    case "picker": {
      const raw = Array.isArray(json.picker) ? json.picker : [];
      const items: PickerItem[] = raw.flatMap((item): PickerItem[] => {
        if (!isRecord(item)) return [];
        const url = str(item.url);
        const type = str(item.type);
        if (!url || !type || !PICKER_TYPES.has(type)) return [];
        const thumb = str(item.thumb);
        return [{ type: type as PickerItem["type"], url, ...(thumb ? { thumb } : {}) }];
      });
      if (items.length === 0) return { kind: "error", code: "content.post.unavailable" };
      const audioUrl = str(json.audio);
      return {
        kind: "picker",
        items,
        ...(audioUrl ? { audio: { url: audioUrl, filename: str(json.audioFilename) ?? "" } } : {}),
      };
    }
    case "local-processing":
      return { kind: "error", code: "local_processing" };
    case "error": {
      const error = isRecord(json.error) ? json.error : {};
      const code = (str(error.code) ?? "generic").replace(/^error\.api\./, "");
      const context = isRecord(error.context) ? error.context : {};
      const service = str(context.service);
      const limit = typeof context.limit === "number" ? context.limit : undefined;
      return { kind: "error", code, ...(service ? { service } : {}), ...(limit !== undefined ? { limit } : {}) };
    }
    default:
      return unknown;
  }
}
