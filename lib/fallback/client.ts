import { mapCobaltResponse } from "@/lib/cobalt/map";
import { USER_AGENT } from "@/lib/cobalt/client";
import type { ResolveOptions, ResolveResult } from "@/lib/cobalt/types";

/**
 * Klien untuk mesin cadangan yt-dlp (folder fallback/). Kontraknya meniru respons
 * cobalt (status tunnel/error), jadi pemetaannya memakai mapCobaltResponse.
 */
export function createFallbackResolver(baseUrl: string, apiKey?: string, doFetch: typeof fetch = fetch) {
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return async function resolve(url: string, o: ResolveOptions): Promise<ResolveResult | null> {
    const headers = new Headers({ Accept: "application/json", "Content-Type": "application/json", "User-Agent": USER_AGENT });
    if (apiKey) headers.set("Authorization", `Api-Key ${apiKey}`);
    try {
      const res = await doFetch(new URL("resolve", base).href, {
        method: "POST",
        headers,
        body: JSON.stringify({ url, mode: o.mode, quality: o.videoQuality, audioFormat: o.audioFormat, audioBitrate: o.audioBitrate }),
        signal: AbortSignal.timeout(45_000),
        cache: "no-store",
      });
      const result = mapCobaltResponse(await res.json());
      if (result.kind === "file") return { ...result, url: new URL(result.url, base).href };
      return result;
    } catch {
      return null;
    }
  };
}
