import { getServerEnv } from "@/lib/env";
import { resolveWithEngines } from "@/lib/cobalt/client";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { createResolveHandler } from "@/lib/server/resolve-handler";
import { getLimiter } from "@/lib/server/limiters";
import { createFallbackResolver } from "@/lib/fallback/client";

export async function POST(request: Request): Promise<Response> {
  const env = getServerEnv();
  const handler = createResolveHandler({
    engines: env.engines,
    apiKey: env.apiKey,
    alwaysProxy: env.alwaysProxy,
    limiter: getLimiter("resolve", env),
    turnstileSecret: env.turnstileSecret,
    verifyTurnstile: (token, ip) => verifyTurnstile(env.turnstileSecret ?? "", token, ip),
    resolve: (url, options, engine) => resolveWithEngines(url, options, engine),
    fallback: env.fallbackUrl ? createFallbackResolver(env.fallbackUrl, env.fallbackKey) : undefined,
  });
  return handler(request);
}
