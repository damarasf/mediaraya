import { getServerEnv } from "@/lib/env";
import { getServices } from "@/lib/cobalt/client";

/** Status mesin tanpa membocorkan URL atau versi. */
export async function GET(): Promise<Response> {
  const env = getServerEnv();
  const checks = await Promise.all(
    env.engines.map(async (engine) => Boolean(await getServices({ engines: [engine], apiKey: env.apiKey, timeoutMs: 4_000 }))),
  );
  const ok = checks.some(Boolean);
  return Response.json(
    { ok, engines: checks.map((up) => ({ ok: up })) },
    { status: ok ? 200 : 503, headers: { "cache-control": "public, s-maxage=30, stale-while-revalidate=60" } },
  );
}
