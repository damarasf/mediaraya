import { RETRYABLE_CODES } from "@/lib/cobalt/errors";
import type { ResolveOptions, ResolveResult } from "@/lib/cobalt/types";

type Deps = {
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  /** Token Turnstile sekali pakai; dipanggil sebelum setiap percobaan (termasuk coba ulang). */
  getToken?: () => Promise<string | undefined>;
  signal?: AbortSignal;
};

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function once(url: string, options: ResolveOptions, deps: Deps): Promise<ResolveResult> {
  const doFetch = deps.fetch ?? fetch;
  try {
    const turnstileToken = deps.getToken ? await deps.getToken() : undefined;
    const res = await doFetch("/api/resolve", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url, ...options, ...(turnstileToken ? { turnstileToken } : {}) }),
      signal: deps.signal,
    });
    const data = (await res.json()) as ResolveResult;
    if (data && typeof data === "object" && "kind" in data) return data;
    return { kind: "error", code: "unknown_response" };
  } catch (error) {
    if (deps.signal?.aborted) throw error;
    return { kind: "error", code: "engine_unreachable" };
  }
}

/** Panggil /api/resolve; error sementara dicoba ulang otomatis satu kali. */
export async function requestResolve(url: string, options: ResolveOptions, deps: Deps = {}): Promise<ResolveResult> {
  const first = await once(url, options, deps);
  if (first.kind !== "error" || !RETRYABLE_CODES.has(first.code)) return first;
  await (deps.sleep ?? wait)(1200);
  return once(url, options, deps);
}
