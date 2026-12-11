import { getServerEnv } from "@/lib/env";
import { fetchOEmbed } from "@/lib/preview/oembed";
import { validateUrl, extractUrl } from "@/lib/security/url";
import { getClientIp } from "@/lib/security/client-ip";
import { getLimiter } from "@/lib/server/limiters";
import type { LinkPreview } from "@/lib/preview/types";

// POST (bukan GET ?url=) agar link pengguna tidak tercatat di log akses.
const cache = new Map<string, { at: number; value: LinkPreview | null }>();
const TTL = 60 * 60 * 1000;

export async function POST(request: Request): Promise<Response> {
  const headers = { "cache-control": "no-store" };
  let url: string | null = null;
  try {
    const body = (await request.json()) as { url?: unknown };
    url = typeof body.url === "string" ? extractUrl(body.url) : null;
  } catch {}
  if (!url || !validateUrl(url).ok) return Response.json({ preview: null }, { status: 400, headers });

  const env = getServerEnv();
  const limit = await getLimiter("preview", env, env.rateLimitMax * 3).check(getClientIp(request.headers)).catch(() => ({ ok: true }));
  if (!limit.ok) return Response.json({ preview: null }, { status: 429, headers });

  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < TTL) return Response.json({ preview: hit.value }, { headers });

  const preview = await fetchOEmbed(url);
  if (cache.size > 500) cache.delete(cache.keys().next().value!);
  cache.set(url, { at: Date.now(), value: preview });
  return Response.json({ preview }, { headers });
}
