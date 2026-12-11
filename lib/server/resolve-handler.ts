import { extractUrl, validateUrl } from "@/lib/security/url";
import { getClientIp } from "@/lib/security/client-ip";
import type { RateLimiter } from "@/lib/security/rate-limit";
import {
  AUDIO_BITRATES, AUDIO_FORMATS, DOWNLOAD_MODES, FILENAME_STYLES, VIDEO_QUALITIES,
  type ResolveOptions, type ResolveResult,
} from "@/lib/cobalt/types";

export type ResolveDeps = {
  engines: string[];
  apiKey?: string;
  alwaysProxy?: boolean;
  limiter: RateLimiter;
  turnstileSecret?: string;
  verifyTurnstile: (token: string, ip: string) => Promise<boolean>;
  resolve: (url: string, options: ResolveOptions, engine: { engines: string[]; apiKey?: string; alwaysProxy: boolean }) => Promise<ResolveResult>;
  /** Dipanggil bila mesin utama menyatakan layanan tidak didukung (tahap fallback). */
  fallback?: (url: string, options: ResolveOptions) => Promise<ResolveResult | null>;
};

const MAX_BODY_BYTES = 8 * 1024;
const DEFAULTS: ResolveOptions = { mode: "auto", videoQuality: "1080", audioFormat: "mp3", audioBitrate: "128", filenameStyle: "basic" };
const FALLBACK_CODES = new Set(["service.unsupported", "link.unsupported"]);

function json(body: ResolveResult, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra },
  });
}

function pick<T extends readonly string[]>(allowed: T, value: unknown, fallback: T[number]): T[number] | null {
  if (value === undefined || value === null || value === "") return fallback;
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? value : null;
}

type ParsedBody = { url: string; options: ResolveOptions; turnstileToken?: string };

function parseBody(raw: unknown): ParsedBody | null {
  if (typeof raw !== "object" || raw === null) return null;
  const b = raw as Record<string, unknown>;
  if (typeof b.url !== "string") return null;
  const mode = pick(DOWNLOAD_MODES, b.mode, DEFAULTS.mode);
  const videoQuality = pick(VIDEO_QUALITIES, b.videoQuality, DEFAULTS.videoQuality);
  const audioFormat = pick(AUDIO_FORMATS, b.audioFormat, DEFAULTS.audioFormat);
  const audioBitrate = pick(AUDIO_BITRATES, b.audioBitrate, DEFAULTS.audioBitrate);
  const filenameStyle = pick(FILENAME_STYLES, b.filenameStyle, DEFAULTS.filenameStyle);
  if (!mode || !videoQuality || !audioFormat || !audioBitrate || !filenameStyle) return null;
  return {
    url: b.url,
    options: { mode, videoQuality, audioFormat, audioBitrate, filenameStyle },
    turnstileToken: typeof b.turnstileToken === "string" ? b.turnstileToken : undefined,
  };
}

/** POST /api/resolve. Catatan privasi: URL pengguna tidak boleh masuk log. */
export function createResolveHandler(deps: ResolveDeps) {
  return async function handle(request: Request): Promise<Response> {
    const text = await request.text().catch(() => "");
    if (!text || text.length > MAX_BODY_BYTES) return json({ kind: "error", code: "invalid_body" }, 400);

    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      return json({ kind: "error", code: "invalid_body" }, 400);
    }
    const body = parseBody(raw);
    if (!body) return json({ kind: "error", code: "invalid_body" }, 400);

    const candidate = extractUrl(body.url) ?? body.url;
    const valid = validateUrl(candidate);
    if (!valid.ok) return json({ kind: "error", code: "invalid_url" }, 400);

    const ip = getClientIp(request.headers);
    const limit = await deps.limiter.check(ip).catch(() => ({ ok: true, remaining: 0, retryAfter: 0 }));
    if (!limit.ok) {
      return json({ kind: "error", code: "rate_limited", retryAfter: limit.retryAfter }, 429, { "retry-after": String(limit.retryAfter) });
    }

    if (deps.turnstileSecret) {
      const passed = body.turnstileToken ? await deps.verifyTurnstile(body.turnstileToken, ip).catch(() => false) : false;
      if (!passed) return json({ kind: "error", code: "turnstile_failed" }, 403);
    }

    let result: ResolveResult;
    try {
      result = await deps.resolve(valid.url.href, body.options, { engines: deps.engines, apiKey: deps.apiKey, alwaysProxy: Boolean(deps.alwaysProxy) });
    } catch {
      console.error("[resolve] engine call failed");
      result = { kind: "error", code: "engine_unreachable" };
    }

    if (result.kind === "error" && FALLBACK_CODES.has(result.code) && deps.fallback) {
      const fallback = await deps.fallback(valid.url.href, body.options).catch(() => null);
      if (fallback && fallback.kind !== "error") result = fallback;
    }

    if (result.kind === "error" && result.code === "engine_unreachable") return json(result, 502);
    return json(result);
  };
}
