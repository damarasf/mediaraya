import { getServerEnv } from "@/lib/env";
import { getServices } from "@/lib/cobalt/client";

/** Daftar layanan diambil dinamis dari GET / mesin cobalt. CDN menyimpannya 1 jam. */
export async function GET(): Promise<Response> {
  const env = getServerEnv();
  const info = await getServices({ engines: env.engines, apiKey: env.apiKey });
  const body = info
    ? { services: info.services, version: info.version, fallback: Boolean(env.fallbackUrl), alwaysProxy: env.alwaysProxy }
    : { services: [], version: "", fallback: Boolean(env.fallbackUrl), alwaysProxy: env.alwaysProxy, error: "engine_unreachable" };
  return Response.json(body, {
    status: info ? 200 : 502,
    headers: { "cache-control": info ? "public, s-maxage=3600, stale-while-revalidate=86400" : "no-store" },
  });
}
