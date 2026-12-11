export type ErrorGroup =
  | "invalid_link" | "unsupported" | "disabled" | "audio_not_supported" | "fetch_fail" | "fetch_rate"
  | "short_link" | "too_long" | "unavailable" | "live" | "private" | "age" | "region" | "paid"
  | "no_format" | "youtube_blocked" | "drm" | "rate" | "engine_busy" | "engine_auth"
  | "local_processing" | "turnstile" | "generic";

const EXACT: Record<string, ErrorGroup> = {
  invalid_url: "invalid_link",
  "link.invalid": "invalid_link",
  "link.unsupported": "unsupported",
  "service.unsupported": "unsupported",
  "service.disabled": "disabled",
  "service.audio_not_supported": "audio_not_supported",
  "fetch.rate": "fetch_rate",
  "fetch.short_link": "short_link",
  "content.too_long": "too_long",
  "content.video.unavailable": "unavailable",
  "content.post.unavailable": "unavailable",
  "content.video.live": "live",
  "content.paid": "paid",
  "content.region": "region",
  "content.video.region": "region",
  "youtube.no_matching_format": "no_format",
  "youtube.drm": "drm",
  rate_limited: "rate",
  rate_exceeded: "engine_busy",
  capacity: "engine_busy",
  unreachable: "engine_busy",
  timed_out: "engine_busy",
  engine_unreachable: "engine_busy",
  local_processing: "local_processing",
  turnstile_failed: "turnstile",
};

/** Petakan kode error cobalt (tanpa awalan error.api.) atau kode Mediaraya ke grup pesan. */
export function errorGroup(code: string): ErrorGroup {
  if (code in EXACT) return EXACT[code];
  if (code.startsWith("auth.")) return "engine_auth";
  if (code.startsWith("fetch.")) return "fetch_fail";
  if (/^content\.(video|post)\.private$/.test(code)) return "private";
  if (/^content\.(video|post)\.age$/.test(code)) return "age";
  if (code.startsWith("youtube.")) return "youtube_blocked";
  return "generic";
}

/** Error sementara yang layak dicoba ulang otomatis satu kali di klien. */
export const RETRYABLE_CODES = new Set(["fetch.rate", "timed_out", "engine_unreachable", "capacity", "unreachable"]);
