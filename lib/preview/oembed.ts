import { detectPlatform } from "@/lib/platforms";
import type { LinkPreview } from "./types";

const ENDPOINTS: Partial<Record<string, (u: string) => string>> = {
  youtube: (u) => `https://www.youtube.com/oembed?format=json&url=${u}`,
  tiktok: (u) => `https://www.tiktok.com/oembed?url=${u}`,
  vimeo: (u) => `https://vimeo.com/api/oembed.json?url=${u}`,
  soundcloud: (u) => `https://soundcloud.com/oembed?format=json&url=${u}`,
  reddit: (u) => `https://www.reddit.com/oembed?url=${u}`,
  twitter: (u) => `https://publish.twitter.com/oembed?omit_script=1&url=${u}`,
  dailymotion: (u) => `https://www.dailymotion.com/services/oembed?format=json&url=${u}`,
};

/** Endpoint oEmbed resmi milik platform (allowlist tetap, bukan dari input pengguna). */
export function oembedEndpoint(url: string): string | null {
  const platform = detectPlatform(url);
  const build = platform ? ENDPOINTS[platform] : undefined;
  return build ? build(encodeURIComponent(url)) : null;
}

const text = (v: unknown, max = 200) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);

export async function fetchOEmbed(url: string, doFetch: typeof fetch = fetch): Promise<LinkPreview | null> {
  const endpoint = oembedEndpoint(url);
  if (!endpoint) return null;
  try {
    const res = await doFetch(endpoint, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(3_000), redirect: "follow" });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    const author = text(data.author_name, 120);
    const title = text(data.title) ?? author;
    if (!title) return null;
    const thumbRaw = text(data.thumbnail_url, 1000);
    const thumb = thumbRaw?.startsWith("https://") ? thumbRaw : undefined;
    return { title, ...(author ? { author } : {}), ...(thumb ? { thumb } : {}) };
  } catch {
    return null;
  }
}
