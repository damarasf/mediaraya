import { mapCobaltResponse, toCobaltBody } from "./map";
import type { ResolveOptions, ResolveResult } from "./types";

export const USER_AGENT = "Mediaraya/1.0 (+https://github.com/mediaraya/mediaraya)";

/** Error dari mesin yang membuat kita mencoba mesin berikutnya. */
const FAILOVER_CODES = new Set(["capacity", "unreachable", "timed_out", "rate_exceeded", "unknown_response", "generic"]);

type EngineOptions = {
  engines: string[];
  apiKey?: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
  /** Paksa semua file lewat tunnel mesin (nama file konsisten, unduh massal andal). */
  alwaysProxy?: boolean;
};

function headers(apiKey?: string): Headers {
  const h = new Headers({ Accept: "application/json", "Content-Type": "application/json", "User-Agent": USER_AGENT });
  if (apiKey) h.set("Authorization", `Api-Key ${apiKey}`);
  return h;
}

async function fetchJson(doFetch: typeof fetch, url: string, init: RequestInit, timeoutMs: number): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await doFetch(url, { ...init, signal: controller.signal, cache: "no-store" });
    const type = res.headers.get("content-type") ?? "";
    if (!type.includes("json")) throw new Error(`non-json ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Kirim link ke mesin cobalt berurutan sampai satu memberi jawaban yang bermakna.
 * Link pengguna tidak pernah dicatat di sini.
 */
export async function resolveWithEngines(url: string, options: ResolveOptions, opts: EngineOptions): Promise<ResolveResult> {
  const doFetch = opts.fetch ?? fetch;
  const timeoutMs = opts.timeoutMs ?? 20_000;
  let lastEngineError: ResolveResult | null = null;

  for (const engine of opts.engines) {
    let json: unknown;
    try {
      json = await fetchJson(doFetch, engine, { method: "POST", headers: headers(opts.apiKey), body: JSON.stringify(toCobaltBody(url, options, { alwaysProxy: opts.alwaysProxy })) }, timeoutMs);
    } catch {
      continue;
    }
    const result = mapCobaltResponse(json);
    if (result.kind === "error" && FAILOVER_CODES.has(result.code)) {
      lastEngineError = result;
      continue;
    }
    return result;
  }

  if (lastEngineError && lastEngineError.kind === "error" && lastEngineError.code === "rate_exceeded") return lastEngineError;
  return { kind: "error", code: "engine_unreachable" };
}

export async function getServices(opts: EngineOptions): Promise<{ services: string[]; version: string } | null> {
  const doFetch = opts.fetch ?? fetch;
  for (const engine of opts.engines) {
    try {
      const json = (await fetchJson(doFetch, engine, { method: "GET", headers: headers(opts.apiKey) }, opts.timeoutMs ?? 5_000)) as {
        cobalt?: { version?: unknown; services?: unknown };
      };
      const services = json.cobalt?.services;
      if (Array.isArray(services)) {
        return { services: services.filter((s): s is string => typeof s === "string"), version: String(json.cobalt?.version ?? "") };
      }
    } catch {
      continue;
    }
  }
  return null;
}
